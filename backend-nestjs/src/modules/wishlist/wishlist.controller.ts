import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateWishlistItemDto } from "./dto/create-wishlist-item.dto";
import { WishlistService } from "./wishlist.service";

@Controller("wishlist")
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  getWishlist(@CurrentUser() user: any) {
    return this.wishlistService.getWishlist(user);
  }

  @Post()
  addItem(@CurrentUser() user: any, @Body() dto: CreateWishlistItemDto) {
    return this.wishlistService.addToWishlist(user, dto);
  }

  @Delete(":id")
  removeItem(@CurrentUser() user: any, @Param("id") id: string) {
    return this.wishlistService.removeFromWishlist(user, Number(id));
  }
}
