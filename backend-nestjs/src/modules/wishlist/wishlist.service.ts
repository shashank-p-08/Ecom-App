import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProductsService } from "../products/products.service";
import { User } from "../users/entities/user.entity";
import { CreateWishlistItemDto } from "./dto/create-wishlist-item.dto";
import { WishlistItemResponseDto } from "./dto/wishlist-item-response.dto";
import { WishlistItem } from "./entities/wishlist-item.entity";

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(WishlistItem)
    private readonly wishlistRepository: Repository<WishlistItem>,
    private readonly productsService: ProductsService,
  ) {}

  async getWishlist(user: User) {
    const items = await this.wishlistRepository.find({
      where: { user_id: user.id },
      relations: ["product", "product.categoryRelation"],
    });
    return items.map((item) => new WishlistItemResponseDto(item));
  }

  async addToWishlist(user: User, dto: CreateWishlistItemDto) {
    const product = await this.productsService.findById(dto.product_id);
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    const existing = await this.wishlistRepository.findOne({
      where: { user_id: user.id, product_id: dto.product_id },
    });
    if (existing) {
      const reloaded = await this.wishlistRepository.findOne({
        where: { id: existing.id },
        relations: ["product", "product.categoryRelation"],
      });
      return new WishlistItemResponseDto(reloaded);
    }

    const item = this.wishlistRepository.create({
      user_id: user.id,
      product_id: product.id,
    });

    const saved = await this.wishlistRepository.save(item);
    // Reload with relations for response
    const reloaded = await this.wishlistRepository.findOne({
      where: { id: saved.id },
      relations: ["product", "product.categoryRelation"],
    });
    return new WishlistItemResponseDto(reloaded);
  }

  async removeFromWishlist(user: User, id: number) {
    const item = await this.wishlistRepository.findOne({
      where: { id, user_id: user.id },
    });
    if (!item) {
      throw new NotFoundException("Wishlist item not found");
    }
    await this.wishlistRepository.remove(item);
    return { success: true };
  }
}
