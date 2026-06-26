import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";
import { OrderItem } from "./order-item.entity";

@Entity("orders")
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "user_id", type: "int", nullable: true })
  user_id: number;

  @ManyToOne(() => User, (user) => user.orders, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ type: "int" })
  total: number;

  @Column({ default: "Processing" })
  status: string;

  @Column({ name: "shipping_address", type: "text", nullable: true })
  shipping_address: string;

  @Column({
    name: "payment_method",
    type: "varchar",
    length: 255,
    nullable: true,
  })
  payment_method: string;

  @CreateDateColumn({ name: "created_at" })
  created_at: Date;

  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true,
    eager: true,
  })
  items: OrderItem[];
}
