import { IsNumber, IsOptional, IsString } from "class-validator";
import { Type } from "class-transformer";

export class AiSearchDto {
  @IsString()
  query: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  minPrice?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  maxPrice?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  minRating?: number;
}

export class AiAskDto {
  @IsString()
  query: string;
}

export class AiSuggestDto {
  @IsString()
  query: string;
}
