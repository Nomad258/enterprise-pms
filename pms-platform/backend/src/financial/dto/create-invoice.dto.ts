import {
    IsNotEmpty,
    IsUUID,
    IsArray,
    ValidateNested,
    IsNumber,
    IsString,
    IsOptional,
    Min,
} from 'class-validator';
import { Type } from 'class-transformer';

class InvoiceItemDto {
    @IsString()
    @IsNotEmpty()
    description: string;

    @IsNumber()
    @Min(0)
    quantity: number;

    @IsNumber()
    @Min(0)
    unitPrice: number;

    @IsNumber()
    @Min(0)
    amount: number;

    @IsNumber()
    @Min(0)
    @IsOptional()
    taxRate?: number;

    @IsNumber()
    @Min(0)
    @IsOptional()
    taxAmount?: number;
}

export class CreateInvoiceDto {
    @IsUUID('4')
    @IsNotEmpty()
    bookingId: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => InvoiceItemDto)
    items: InvoiceItemDto[];

    @IsNumber()
    @Min(0)
    subtotal: number;

    @IsNumber()
    @Min(0)
    @IsOptional()
    taxAmount?: number;

    @IsNumber()
    @Min(0)
    @IsOptional()
    discountAmount?: number;

    @IsNumber()
    @Min(0)
    total: number;

    @IsString()
    @IsOptional()
    notes?: string;
}
