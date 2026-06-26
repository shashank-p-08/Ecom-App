import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Category } from "../../categories/entities/category.entity";

@Entity("products")
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  name: string;

  @Column({ type: "int" })
  price: number;

  @Column({ name: "category_id", type: "int", nullable: true })
  category_id: number;

  @ManyToOne(() => Category, (category) => category.products, {
    nullable: true,
  })
  @JoinColumn({ name: "category_id" })
  categoryRelation: Category;

  @Column({ type: "text" })
  image: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "decimal", precision: 3, scale: 1, nullable: true })
  rating: number;

  @Column({ type: "int", nullable: true })
  reviews: number;
}
