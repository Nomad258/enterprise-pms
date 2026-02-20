import { IsString, IsOptional, IsEnum, IsNumber, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateMaintenanceRequestDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(['electrical', 'plumbing', 'hvac', 'structural', 'furniture', 'appliance', 'other'])
  @IsOptional()
  category?: string;

  @IsEnum(['low', 'normal', 'high', 'urgent', 'critical'])
  @IsOptional()
  priority?: string;

  @IsEnum(['reported', 'assigned', 'in_progress', 'on_hold', 'completed', 'cancelled'])
  @IsOptional()
  status?: string;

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

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  actualCost?: number;

  @IsString()
  @IsOptional()
  workNotes?: string;

  @IsString()
  @IsOptional()
  completionNotes?: string;
}
