import {
  IsNotEmpty,
  IsString,
  IsDateString,
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
  IsArray,
  IsIn,
} from 'class-validator';

export class CreateBookingDto {
  @IsUUID('4', { message: 'Property ID must be a valid UUID' })
  @IsNotEmpty({ message: 'Property ID is required' })
  propertyId: string;

  @IsDateString({}, { message: 'Check-in must be a valid date' })
  @IsNotEmpty({ message: 'Check-in date is required' })
  checkIn: string;

  @IsDateString({}, { message: 'Check-out must be a valid date' })
  @IsNotEmpty({ message: 'Check-out date is required' })
  checkOut: string;

  @IsNumber()
  @Min(1, { message: 'Number of nights must be at least 1' })
  nights: number;

  @IsString()
  @IsOptional()
  @IsIn(['tentative', 'confirmed', 'checked_in', 'checked_out', 'cancelled'])
  status?: string;

  @IsString()
  @IsOptional()
  @IsIn(['direct', 'booking_com', 'airbnb', 'expedia', 'other'])
  source?: string;

  @IsUUID('4')
  @IsOptional()
  ratePlanId?: string;

  @IsNumber()
  @IsNotEmpty({ message: 'Total amount is required' })
  @Min(0)
  totalAmount: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  amountPaid?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  balanceDue?: number;

  @IsNumber()
  @Min(1, { message: 'At least 1 adult is required' })
  adultCount: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  childCount?: number;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsNotEmpty({ message: 'At least one unit must be selected' })
  unitIds: string[];
}
