import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Product } from "../../products/entities/product.entity";
import { User } from "../../users/entities/user.entity";

@Entity("wishlist")
export class WishlistItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "product_id" })
  product_id: number;

  @Column({ name: "user_id", nullable: true })
  user_id: number;

  @ManyToOne(() => User, (user) => user.wishlistItems, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @ManyToOne(() => Product, { eager: true })
  @JoinColumn({ name: "product_id" })
  product: Product;
}
