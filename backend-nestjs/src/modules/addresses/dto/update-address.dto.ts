import { IsBoolean, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class UpdateAddressDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  label?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  address?: string;

  @IsBoolean()
  @IsOptional()
  is_default?: boolean;
}
