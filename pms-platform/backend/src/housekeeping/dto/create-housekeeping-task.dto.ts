import { IsString, IsNotEmpty, IsOptional, IsEnum, IsInt, Min } from 'class-validator';

export class CreateHousekeepingTaskDto {
  @IsString()
  @IsNotEmpty({ message: 'Property ID is required' })
  propertyId: string;

  @IsString()
  @IsNotEmpty({ message: 'Unit ID is required' })
  unitId: string;

  @IsEnum(['cleaning', 'inspection', 'deep_clean', 'turndown'], {
    message: 'Task type must be one of: cleaning, inspection, deep_clean, turndown',
  })
  @IsOptional()
  taskType?: string = 'cleaning';

  @IsEnum(['low', 'normal', 'high', 'urgent'], {
    message: 'Priority must be one of: low, normal, high, urgent',
  })
  @IsOptional()
  priority?: string = 'normal';

  @IsString()
  @IsOptional()
  assignedTo?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  estimatedDuration?: number; // in minutes

  @IsString()
  @IsOptional()
  notes?: string;
}
