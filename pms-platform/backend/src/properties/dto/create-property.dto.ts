import {
  IsNotEmpty,
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  IsIn,
} from 'class-validator';

export class CreatePropertyDto {
  @IsString()
  @IsNotEmpty({ message: 'Property name is required' })
  @MinLength(2, { message: 'Property name must be at least 2 characters' })
  @MaxLength(255, { message: 'Property name must not exceed 255 characters' })
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  code?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty({ message: 'Property type is required' })
  @IsIn(['hotel', 'apartment', 'resort', 'hostel', 'villa', 'other'], {
    message: 'Invalid property type',
  })
  propertyType: string;

  @IsString()
  @IsNotEmpty({ message: 'Address line 1 is required' })
  addressLine1: string;

  @IsString()
  @IsOptional()
  addressLine2?: string;

  @IsString()
  @IsNotEmpty({ message: 'City is required' })
  city: string;

  @IsString()
  @IsOptional()
  stateProvince?: string;

  @IsString()
  @IsOptional()
  postalCode?: string;

  @IsString()
  @IsNotEmpty({ message: 'Country code is required' })
  @MinLength(2)
  @MaxLength(2)
  countryCode: string;

  @IsString()
  @IsOptional()
  checkinTime?: string;

  @IsString()
  @IsOptional()
  checkoutTime?: string;
}
