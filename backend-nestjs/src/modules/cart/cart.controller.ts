import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CartService } from "./cart.service";
import { CreateCartItemDto } from "./dto/create-cart-item.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";

@Controller("cart")
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@CurrentUser() user: any) {
    return this.cartService.getCart(user);
  }

  @Post()
  addItem(@CurrentUser() user: any, @Body() dto: CreateCartItemDto) {
    return this.cartService.addToCart(user, dto);
  }

  @Put(":id")
  updateItem(
    @CurrentUser() user: any,
    @Param("id") id: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateCartItem(user, Number(id), dto);
  }

  @Delete(":id")
  removeItem(@CurrentUser() user: any, @Param("id") id: string) {
    return this.cartService.removeFromCart(user, Number(id));
  }

  @Delete()
  clearCart(@CurrentUser() user: any) {
    return this.cartService.clearCart(user);
  }
}
