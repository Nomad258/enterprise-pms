import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGuestDto } from './dto/create-guest.dto';
import { UpdateGuestDto } from './dto/update-guest.dto';

interface GuestFilters {
    search?: string;
    guestType?: string;
    isVip?: boolean;
    page?: number;
    limit?: number;
}

@Injectable()
export class GuestsService {
    constructor(private prisma: PrismaService) { }

    async create(data: CreateGuestDto, tenantId: string) {
        return this.prisma.guest.create({
            data: {
                ...data,
                tenantId,
            },
        });
    }

    async findAll(tenantId: string, filters: GuestFilters = {}) {
        const { search, guestType, isVip, page = 1, limit = 50 } = filters;
        const skip = (page - 1) * limit;

        const where: any = { tenantId };

        if (search) {
            where.OR = [
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
            ];
        }

        if (guestType) {
            where.guestType = guestType;
        }

        if (isVip !== undefined) {
            where.isVip = isVip;
        }

        const [guests, total] = await Promise.all([
            this.prisma.guest.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.guest.count({ where }),
        ]);

        return {
            data: guests,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(id: string, tenantId: string) {
        const guest = await this.prisma.guest.findUnique({
            where: { id },
        });

        if (!guest) {
            throw new NotFoundException(`Guest with ID ${id} not found`);
        }

        if (guest.tenantId !== tenantId) {
            throw new ForbiddenException('You do not have access to this guest');
        }

        return guest;
    }

    async update(id: string, data: UpdateGuestDto, tenantId: string) {
        // Verify ownership
        await this.findOne(id, tenantId);

        return this.prisma.guest.update({
            where: { id },
            data,
        });
    }

    async remove(id: string, tenantId: string) {
        // Verify ownership
        await this.findOne(id, tenantId);

        return this.prisma.guest.delete({ where: { id } });
    }
}
