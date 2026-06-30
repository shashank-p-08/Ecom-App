import { ConfigService } from "@nestjs/config";
import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { Address } from "../modules/addresses/entities/address.entity";
import { CartItem } from "../modules/cart/entities/cart-item.entity";
import { Category } from "../modules/categories/entities/category.entity";
import { OrderItem } from "../modules/orders/entities/order-item.entity";
import { Order } from "../modules/orders/entities/order.entity";
import { PaymentMethod } from "../modules/payment-methods/entities/payment-method.entity";
import { Product } from "../modules/products/entities/product.entity";
import { ReturnRequest } from "../modules/returns/entities/return.entity";
import { User } from "../modules/users/entities/user.entity";
import { WishlistItem } from "../modules/wishlist/entities/wishlist-item.entity";
import { AiConfig } from "../modules/ai-search/entities/ai-config.entity";
import { ProductEmbedding } from "../modules/ai-search/entities/product-embedding.entity";
import { SearchLog } from "../modules/ai-search/entities/search-log.entity";

export const databaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: "postgres",
  url: configService.get<string>("DATABASE_URL"),
  host: configService.get<string>("DB_HOST"),
  port: configService.get<number>("DB_PORT"),
  username: configService.get<string>("DB_USERNAME"),
  password: configService.get<string>("DB_PASSWORD"),
  database: configService.get<string>("DB_NAME"),
  entities: [
    User,
    Category,
    Product,
    CartItem,
    WishlistItem,
    Order,
    OrderItem,
    Address,
    PaymentMethod,
    ReturnRequest,
    AiConfig,
    ProductEmbedding,
    SearchLog,
  ],
  synchronize: configService.get<string>("NODE_ENV") !== "production",
  logging: configService.get<string>("NODE_ENV") === "development",
  ssl:
    configService.get<string>("DB_SSL") === "true"
      ? { rejectUnauthorized: false }
      : false,
});
