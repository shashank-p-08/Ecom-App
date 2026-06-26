import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProductsService } from "../products/products.service";
import { User } from "../users/entities/user.entity";
import { CartItemResponseDto } from "./dto/cart-item-response.dto";
import { CreateCartItemDto } from "./dto/create-cart-item.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";
import { CartItem } from "./entities/cart-item.entity";

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepository: Repository<CartItem>,
    private readonly productsService: ProductsService,
  ) {}

  async getCart(user: User) {
    const items = await this.cartRepository.find({
      where: { user_id: user.id },
      relations: ["product", "product.categoryRelation"],
    });
    return items.map((item) => new CartItemResponseDto(item));
  }

  async addToCart(user: User, dto: CreateCartItemDto) {
    const product = await this.productsService.findById(dto.product_id);
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    let item = await this.cartRepository.findOne({
      where: { user_id: user.id, product_id: dto.product_id },
    });

    if (item) {
      item.quantity += dto.quantity;
      const saved = await this.cartRepository.save(item);
      // Reload with relations for response
      const reloaded = await this.cartRepository.findOne({
        where: { id: saved.id },
        relations: ["product", "product.categoryRelation"],
      });
      return new CartItemResponseDto(reloaded);
    }

    item = this.cartRepository.create({
      user_id: user.id,
      product_id: product.id,
      quantity: dto.quantity,
    });

    const saved = await this.cartRepository.save(item);
    // Reload with relations for response
    const reloaded = await this.cartRepository.findOne({
      where: { id: saved.id },
      relations: ["product", "product.categoryRelation"],
    });
    return new CartItemResponseDto(reloaded);
  }

  async updateCartItem(user: User, id: number, dto: UpdateCartItemDto) {
    const item = await this.cartRepository.findOne({
      where: { id, user_id: user.id },
    });
    if (!item) {
      throw new NotFoundException("Cart item not found");
    }

    item.quantity = dto.quantity;
    const saved = await this.cartRepository.save(item);
    const reloaded = await this.cartRepository.findOne({
      where: { id: saved.id },
      relations: ["product", "product.categoryRelation"],
    });
    return new CartItemResponseDto(reloaded);
  }

  async removeFromCart(user: User, id: number) {
    const item = await this.cartRepository.findOne({
      where: { id, user_id: user.id },
    });
    if (!item) {
      throw new NotFoundException("Cart item not found");
    }
    await this.cartRepository.remove(item);
    return { success: true };
  }

  async clearCart(user: User) {
    const items = await this.cartRepository.find({
      where: { user_id: user.id },
    });
    if (items.length === 0) {
      return { success: true };
    }
    await this.cartRepository.remove(items);
    return { success: true };
  }
}
