import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Product } from "../../products/entities/product.entity";

@Entity("product_embeddings")
export class ProductEmbedding {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "product_id", type: "int", unique: true })
  productId: number;

  @ManyToOne(() => Product, { onDelete: "CASCADE" })
  @JoinColumn({ name: "product_id" })
  product: Product;

  @Column({ name: "embedding_text", type: "text" })
  embeddingText: string;

  // pgvector stores this as a native vector type;
  // TypeORM doesn't have a built-in 'vector' column so we store as text
  // and cast in raw queries. The actual column is ALTER-ed to vector(768)
  // by the setup script.
  @Column({ name: "embedding", type: "text", nullable: true })
  embedding: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}
