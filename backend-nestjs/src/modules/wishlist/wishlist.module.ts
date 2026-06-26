import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ProductsModule } from "../products/products.module";
import { WishlistItem } from "./entities/wishlist-item.entity";
import { WishlistController } from "./wishlist.controller";
import { WishlistService } from "./wishlist.service";

@Module({
  imports: [TypeOrmModule.forFeature([WishlistItem]), ProductsModule],
  providers: [WishlistService],
  controllers: [WishlistController],
})
export class WishlistModule {}
