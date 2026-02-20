import {
  IsNotEmpty,
  IsString,
  IsEmail,
  IsOptional,
  MaxLength,
  IsIn,
  IsBoolean,
} from 'class-validator';

export class CreateGuestDto {
  @IsString()
  @IsNotEmpty({ message: 'First name is required' })
  @MaxLength(100)
  firstName: string;

  @IsString()
  @IsNotEmpty({ message: 'Last name is required' })
  @MaxLength(100)
  lastName: string;

  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  @MaxLength(2)
  nationality?: string;

  @IsString()
  @IsOptional()
  @IsIn(['passport', 'id_card', 'drivers_license', 'other'])
  documentType?: string;

  @IsString()
  @IsOptional()
  documentNumber?: string;

  @IsString()
  @IsOptional()
  @IsIn(['regular', 'vip', 'corporate', 'repeat', 'blacklisted'])
  guestType?: string;

  @IsBoolean()
  @IsOptional()
  isVip?: boolean;

  @IsBoolean()
  @IsOptional()
  isBlacklisted?: boolean;

  @IsString()
  @IsOptional()
  notes?: string;
}
