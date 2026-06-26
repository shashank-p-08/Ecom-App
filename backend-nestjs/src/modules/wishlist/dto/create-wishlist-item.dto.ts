import { IsInt, Min } from "class-validator";

export class CreateWishlistItemDto {
  @IsInt()
  @Min(1)
  product_id: number;
}
