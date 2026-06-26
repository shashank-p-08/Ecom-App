import { IsArray, IsInt, IsNotEmpty, IsString, Min } from "class-validator";

export class CreateReturnDto {
  @IsInt()
  @Min(1)
  order_id: number;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsArray()
  @IsInt({ each: true })
  item_ids: number[];
}
