import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';

@Injectable()
export class FinancialService {
    constructor(private prisma: PrismaService) { }

    async generateInvoice(data: CreateInvoiceDto, tenantId: string) {
        // Verify booking exists and belongs to tenant
        const booking = await this.prisma.booking.findUnique({
            where: { id: data.bookingId },
            include: { property: true },
        });

        if (!booking) {
            throw new NotFoundException('Booking not found');
        }

        if (booking.tenantId !== tenantId) {
            throw new BadRequestException('Booking does not belong to this tenant');
        }

        // Generate invoice number
        const year = new Date().getFullYear();
        const month = String(new Date().getMonth() + 1).padStart(2, '0');
        const count = await this.getInvoiceCount(tenantId);
        const invoiceNumber = `INV-${year}${month}-${String(count + 1).padStart(6, '0')}`;

        // For now, store invoice data as JSON
        // In a real implementation, you'd have an Invoice model
        return {
            invoiceNumber,
            bookingId: data.bookingId,
            booking: {
                confirmationNumber: booking.confirmationNumber,
                property: booking.property.name,
                checkIn: booking.checkIn,
                checkOut: booking.checkOut,
            },
            items: data.items,
            subtotal: data.subtotal,
            taxAmount: data.taxAmount || 0,
            discountAmount: data.discountAmount || 0,
            total: data.total,
            notes: data.notes,
            issuedAt: new Date(),
            status: 'pending',
        };
    }

    async getInvoiceCount(tenantId: string): Promise<number> {
        // This would query an Invoice table in a real implementation
        // For now, return a placeholder
        return 0;
    }

    async recordPayment(
        invoiceId: string,
        amount: number,
        method: string,
        tenantId: string,
    ) {
        // In a real implementation, this would:
        // 1. Verify invoice exists and belongs to tenant
        // 2. Create payment record
        // 3. Update booking amountPaid and balanceDue
        // 4. Send payment confirmation

        return {
            paymentId: `PAY-${Date.now()}`,
            amount,
            method,
            status: 'completed',
            processedAt: new Date(),
        };
    }

    async getFinancialSummary(tenantId: string, startDate?: Date, endDate?: Date) {
        const where: any = { tenantId };

        if (startDate || endDate) {
            where.checkIn = {};
            if (startDate) where.checkIn.gte = startDate;
            if (endDate) where.checkIn.lte = endDate;
        }

        const bookings = await this.prisma.booking.findMany({
            where,
            select: {
                totalAmount: true,
                amountPaid: true,
                balanceDue: true,
                status: true,
            },
        });

        const summary = bookings.reduce(
            (acc, booking) => {
                acc.totalRevenue += Number(booking.totalAmount);
                acc.amountCollected += Number(booking.amountPaid);
                acc.outstandingBalance += Number(booking.balanceDue);

                if (booking.status === 'cancelled') {
                    acc.cancelledRevenue += Number(booking.totalAmount);
                }

                return acc;
            },
            {
                totalRevenue: 0,
                amountCollected: 0,
                outstandingBalance: 0,
                cancelledRevenue: 0,
                bookingCount: bookings.length,
            },
        );

        return summary;
    }
}
