import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Address } from "../../addresses/entities/address.entity";
import { CartItem } from "../../cart/entities/cart-item.entity";
import { Order } from "../../orders/entities/order.entity";
import { PaymentMethod } from "../../payment-methods/entities/payment-method.entity";
import { ReturnRequest } from "../../returns/entities/return.entity";
import { WishlistItem } from "../../wishlist/entities/wishlist-item.entity";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  name: string;

  @Column({ type: "varchar", length: 100, unique: true })
  email: string;

  @Column({ type: "varchar", length: 255 })
  password: string;

  @Column({ name: "google_id", type: "varchar", length: 255, nullable: true })
  googleId?: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  @OneToMany(() => CartItem, (cartItem) => cartItem.user)
  cartItems: CartItem[];

  @OneToMany(() => WishlistItem, (wishlistItem) => wishlistItem.user)
  wishlistItems: WishlistItem[];

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @OneToMany(() => Address, (address) => address.user)
  addresses: Address[];

  @OneToMany(() => PaymentMethod, (paymentMethod) => paymentMethod.user)
  paymentMethods: PaymentMethod[];

  @OneToMany(() => ReturnRequest, (returnEntity) => returnEntity.user)
  returns: ReturnRequest[];
}
