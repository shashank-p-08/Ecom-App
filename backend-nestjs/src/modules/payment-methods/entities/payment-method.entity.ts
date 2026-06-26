import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";

@Entity("payment_methods")
export class PaymentMethod {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "user_id", type: "int", nullable: true })
  user_id: number;

  @ManyToOne(() => User, (user) => user.paymentMethods, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ length: 20 })
  type: string;

  @Column({ length: 20, nullable: true })
  brand: string;

  @Column({ length: 4, nullable: true })
  last4: string;

  @Column({ name: "upi_id", length: 50, nullable: true })
  upi_id: string;

  @Column({ name: "is_default", default: false })
  is_default: boolean;

  @CreateDateColumn({ name: "created_at" })
  created_at: Date;
}
