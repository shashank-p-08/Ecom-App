import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { databaseConfig } from "./config/database.config";
import { AddressesModule } from "./modules/addresses/addresses.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CartModule } from "./modules/cart/cart.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { PaymentMethodsModule } from "./modules/payment-methods/payment-methods.module";
import { ProductsModule } from "./modules/products/products.module";
import { ReturnsModule } from "./modules/returns/returns.module";
import { StripeModule } from "./modules/stripe/stripe.module";
import { UsersModule } from "./modules/users/users.module";
import { WishlistModule } from "./modules/wishlist/wishlist.module";
import { AiSearchModule } from "./modules/ai-search/ai-search.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),
    AuthModule,
    UsersModule,
    ProductsModule,
    CategoriesModule,
    CartModule,
    WishlistModule,
    OrdersModule,
    AddressesModule,
    PaymentMethodsModule,
    ReturnsModule,
    StripeModule,
    AiSearchModule,
  ],
})
export class AppModule {}
