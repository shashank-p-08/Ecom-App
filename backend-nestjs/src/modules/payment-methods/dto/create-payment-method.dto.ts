import { IsBoolean, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreatePaymentMethodDto {
  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsOptional()
  brand?: string;

  @IsString()
  @IsOptional()
  last4?: string;

  @IsString()
  @IsOptional()
  upi_id?: string;

  @IsBoolean()
  @IsOptional()
  is_default?: boolean;
}
