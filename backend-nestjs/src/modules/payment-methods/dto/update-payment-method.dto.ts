import { IsBoolean, IsOptional, IsString } from "class-validator";

export class UpdatePaymentMethodDto {
  @IsString()
  @IsOptional()
  type?: string;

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
