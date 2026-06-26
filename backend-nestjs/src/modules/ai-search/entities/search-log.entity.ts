import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity("search_logs")
export class SearchLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "text" })
  query: string;

  @Column({ name: "intent_type", type: "varchar", length: 50 })
  intentType: string;

  @Column({ name: "result_count", type: "int", default: 0 })
  resultCount: number;

  @Column({ name: "user_id", type: "int", nullable: true })
  userId: number;

  @Column({ name: "latency_ms", type: "int", nullable: true })
  latencyMs: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
