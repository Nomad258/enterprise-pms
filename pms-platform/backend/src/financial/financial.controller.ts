import {
    Controller,
    Post,
    Get,
    Body,
    Query,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { FinancialService } from './financial.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator';

@Controller('financial')
@UseGuards(JwtAuthGuard)
export class FinancialController {
    constructor(private readonly financialService: FinancialService) { }

    @Post('invoices')
    @HttpCode(HttpStatus.CREATED)
    generateInvoice(
        @Body() createInvoiceDto: CreateInvoiceDto,
        @CurrentUser() user: CurrentUserPayload,
    ) {
        return this.financialService.generateInvoice(createInvoiceDto, user.tenantId);
    }

    @Post('payments')
    @HttpCode(HttpStatus.CREATED)
    recordPayment(
        @Body() paymentData: { invoiceId: string; amount: number; method: string },
        @CurrentUser() user: CurrentUserPayload,
    ) {
        return this.financialService.recordPayment(
            paymentData.invoiceId,
            paymentData.amount,
            paymentData.method,
            user.tenantId,
        );
    }

    @Get('summary')
    getSummary(
        @CurrentUser() user: CurrentUserPayload,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return this.financialService.getFinancialSummary(
            user.tenantId,
            startDate ? new Date(startDate) : undefined,
            endDate ? new Date(endDate) : undefined,
        );
    }
}
