import * as dotenv from "dotenv";
import { DataSource } from "typeorm";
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
import { ProductEmbedding } from "../modules/ai-search/entities/product-embedding.entity";
import { SearchLog } from "../modules/ai-search/entities/search-log.entity";
import { AiConfig } from "../modules/ai-search/entities/ai-config.entity";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [
    User,
    Address,
    PaymentMethod,
    Category,
    Product,
    CartItem,
    WishlistItem,
    Order,
    OrderItem,
    ReturnRequest,
    ProductEmbedding,
    SearchLog,
    AiConfig,
  ],
  synchronize: process.env.NODE_ENV !== "production",
  logging: process.env.NODE_ENV === "development",
  ssl:
    process.env.DB_SSL === "true"
      ? {
          rejectUnauthorized: false,
        }
      : false,
});
