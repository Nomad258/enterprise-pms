import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

interface BookingFilters {
    status?: string;
    propertyId?: string;
    dateFrom?: string;
    dateTo?: string;
}

@Injectable()
export class BookingsService {
    constructor(private prisma: PrismaService) { }

    async create(data: CreateBookingDto, tenantId: string) {
        // Validate dates
        const checkIn = new Date(data.checkIn);
        const checkOut = new Date(data.checkOut);
        const now = new Date();

        if (checkIn < now) {
            throw new BadRequestException('Check-in date cannot be in the past');
        }

        if (checkOut <= checkIn) {
            throw new BadRequestException('Check-out date must be after check-in date');
        }

        // Check if units exist and belong to the property
        const units = await this.prisma.unit.findMany({
            where: {
                id: { in: data.unitIds },
                propertyId: data.propertyId,
                tenantId,
            },
        });

        if (units.length !== data.unitIds.length) {
            throw new BadRequestException('One or more units not found or do not belong to this property');
        }

        // Check availability (simplified - check if units are already booked for overlapping dates)
        const overlappingBookings = await this.prisma.booking.findMany({
            where: {
                tenantId,
                propertyId: data.propertyId,
                units: {
                    some: {
                        id: { in: data.unitIds },
                    },
                },
                status: { in: ['confirmed', 'checked_in', 'tentative'] },
                OR: [
                    {
                        AND: [
                            { checkIn: { lte: checkIn } },
                            { checkOut: { gt: checkIn } },
                        ],
                    },
                    {
                        AND: [
                            { checkIn: { lt: checkOut } },
                            { checkOut: { gte: checkOut } },
                        ],
                    },
                    {
                        AND: [
                            { checkIn: { gte: checkIn } },
                            { checkOut: { lte: checkOut } },
                        ],
                    },
                ],
            },
            include: { units: true },
        });

        if (overlappingBookings.length > 0) {
            throw new ConflictException('One or more units are not available for the selected dates');
        }

        // Generate confirmation number
        const year = new Date().getFullYear();
        const count = await this.prisma.booking.count({ where: { tenantId } });
        const confirmationNumber = `BK-${year}-${String(count + 1).padStart(6, '0')}`;

        // Calculate balance due
        const balanceDue = data.totalAmount - (data.amountPaid || 0);

        // Create booking
        return this.prisma.booking.create({
            data: {
                tenantId,
                propertyId: data.propertyId,
                confirmationNumber,
                checkIn: data.checkIn,
                checkOut: data.checkOut,
                nights: data.nights,
                status: data.status || 'confirmed',
                source: data.source || 'direct',
                ratePlanId: data.ratePlanId,
                totalAmount: data.totalAmount,
                amountPaid: data.amountPaid || 0,
                balanceDue,
                adultCount: data.adultCount,
                childCount: data.childCount || 0,
                units: {
                    connect: data.unitIds.map((id) => ({ id })),
                },
            },
            include: {
                property: true,
                units: { include: { unitType: true } },
                ratePlan: true,
            },
        });
    }

    async findAll(tenantId: string, filters: BookingFilters = {}) {
        const where: any = { tenantId };

        if (filters.status) {
            where.status = filters.status;
        }

        if (filters.propertyId) {
            where.propertyId = filters.propertyId;
        }

        if (filters.dateFrom || filters.dateTo) {
            where.AND = [];
            if (filters.dateFrom) {
                where.AND.push({ checkIn: { gte: new Date(filters.dateFrom) } });
            }
            if (filters.dateTo) {
                where.AND.push({ checkOut: { lte: new Date(filters.dateTo) } });
            }
        }

        return this.prisma.booking.findMany({
            where,
            include: {
                property: { select: { id: true, name: true, code: true } },
                units: { select: { id: true, unitNumber: true, name: true } },
                ratePlan: { select: { id: true, name: true, code: true } },
            },
            orderBy: { checkIn: 'desc' },
        });
    }

    async findOne(id: string, tenantId: string) {
        const booking = await this.prisma.booking.findUnique({
            where: { id },
            include: {
                property: true,
                units: { include: { unitType: true } },
                ratePlan: true,
                tenant: { select: { id: true, name: true, defaultCurrency: true } },
            },
        });

        if (!booking) {
            throw new NotFoundException(`Booking with ID ${id} not found`);
        }

        if (booking.tenantId !== tenantId) {
            throw new ForbiddenException('You do not have access to this booking');
        }

        return booking;
    }

    async update(id: string, data: UpdateBookingDto, tenantId: string) {
        // Verify ownership
        const booking = await this.findOne(id, tenantId);

        // If dates are being updated, check availability
        if (data.checkIn || data.checkOut) {
            const checkIn = data.checkIn ? new Date(data.checkIn) : booking.checkIn;
            const checkOut = data.checkOut ? new Date(data.checkOut) : booking.checkOut;

            if (checkOut <= checkIn) {
                throw new BadRequestException('Check-out date must be after check-in date');
            }
        }

        // Recalculate balance if amounts change
        let updateData: any = { ...data };
        if (data.totalAmount !== undefined || data.amountPaid !== undefined) {
            const totalAmount = data.totalAmount ?? booking.totalAmount;
            const amountPaid = data.amountPaid ?? booking.amountPaid;
            updateData.balanceDue = Number(totalAmount) - Number(amountPaid);
        }

        // Remove unitIds from update data as it's handled separately
        if (data.unitIds) {
            const { unitIds, ...rest } = updateData;
            updateData = rest;
        }

        return this.prisma.booking.update({
            where: { id },
            data: updateData,
            include: {
                property: true,
                units: { include: { unitType: true } },
                ratePlan: true,
            },
        });
    }

    async remove(id: string, tenantId: string) {
        // Verify ownership
        await this.findOne(id, tenantId);

        return this.prisma.booking.delete({ where: { id } });
    }

    async checkIn(id: string, tenantId: string) {
        const booking = await this.findOne(id, tenantId);

        if (booking.status === 'checked_in') {
            throw new BadRequestException('Booking is already checked in');
        }

        if (booking.status === 'checked_out') {
            throw new BadRequestException('Cannot check in a checked-out booking');
        }

        if (booking.status === 'cancelled') {
            throw new BadRequestException('Cannot check in a cancelled booking');
        }

        // Update unit statuses to occupied
        await this.prisma.unit.updateMany({
            where: {
                id: { in: booking.units.map((u) => u.id) },
            },
            data: { status: 'occupied' },
        });

        return this.prisma.booking.update({
            where: { id },
            data: { status: 'checked_in' },
            include: {
                property: true,
                units: { include: { unitType: true } },
            },
        });
    }

    async checkOut(id: string, tenantId: string) {
        const booking = await this.findOne(id, tenantId);

        if (booking.status !== 'checked_in') {
            throw new BadRequestException('Booking must be checked in before checkout');
        }

        // Update unit statuses to dirty (needs housekeeping)
        await this.prisma.unit.updateMany({
            where: {
                id: { in: booking.units.map((u) => u.id) },
            },
            data: {
                status: 'dirty',
                housekeepingStatus: 'dirty',
            },
        });

        return this.prisma.booking.update({
            where: { id },
            data: { status: 'checked_out' },
            include: {
                property: true,
                units: { include: { unitType: true } },
            },
        });
    }

    async cancel(id: string, tenantId: string) {
        const booking = await this.findOne(id, tenantId);

        if (booking.status === 'checked_out') {
            throw new BadRequestException('Cannot cancel a checked-out booking');
        }

        if (booking.status === 'cancelled') {
            throw new BadRequestException('Booking is already cancelled');
        }

        return this.prisma.booking.update({
            where: { id },
            data: { status: 'cancelled' },
            include: {
                property: true,
                units: { include: { unitType: true } },
            },
        });
    }
}
