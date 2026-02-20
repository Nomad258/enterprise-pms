import { IsString, IsOptional, IsEnum, IsInt, Min } from 'class-validator';

export class UpdateHousekeepingTaskDto {
  @IsEnum(['cleaning', 'inspection', 'deep_clean', 'turndown'])
  @IsOptional()
  taskType?: string;

  @IsEnum(['low', 'normal', 'high', 'urgent'])
  @IsOptional()
  priority?: string;

  @IsEnum(['pending', 'in_progress', 'completed', 'cancelled'])
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  assignedTo?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  estimatedDuration?: number;

  @IsInt()
  @Min(1)
  @IsOptional()
  actualDuration?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  completionNotes?: string;
}
