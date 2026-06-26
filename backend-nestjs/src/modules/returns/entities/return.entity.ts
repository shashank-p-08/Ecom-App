import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";

@Entity("returns")
export class ReturnRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "order_id" })
  order_id: number;

  @Column({ type: "text" })
  reason: string;

  @Column({ name: "item_ids", type: "simple-json", nullable: true })
  item_ids: number[];

  @Column({ default: "Pending" })
  status: string;

  @CreateDateColumn({ name: "created_at" })
  created_at: Date;

  @Column({ name: "user_id", type: "int", nullable: true })
  user_id: number;

  @ManyToOne(() => User, (user) => user.returns, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;
}
