import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMaintenanceRequestDto {
  @IsString()
  @IsNotEmpty({ message: 'Property ID is required' })
  propertyId: string;

  @IsString()
  @IsOptional()
  unitId?: string;

  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  description: string;

  @IsEnum(['electrical', 'plumbing', 'hvac', 'structural', 'furniture', 'appliance', 'other'], {
    message: 'Category must be one of: electrical, plumbing, hvac, structural, furniture, appliance, other',
  })
  @IsNotEmpty({ message: 'Category is required' })
  category: string;

  @IsEnum(['low', 'normal', 'high', 'urgent', 'critical'], {
    message: 'Priority must be one of: low, normal, high, urgent, critical',
  })
  @IsOptional()
  priority?: string = 'normal';

  @IsString()
  @IsNotEmpty({ message: 'Reporter name is required' })
  reportedBy: string;

  @IsString()
  @IsOptional()
  assignedTo?: string;

  @IsDateString()
  @IsOptional()
  scheduledFor?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  estimatedCost?: number;
}
