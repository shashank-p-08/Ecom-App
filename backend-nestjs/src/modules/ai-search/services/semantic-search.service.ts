import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProductEmbedding } from "../entities/product-embedding.entity";
import {
  ExtractedFilters,
  ScoredProduct,
} from "../interfaces/search.interfaces";
import { EmbeddingService } from "./embedding.service";

@Injectable()
export class SemanticSearchService {
  private readonly logger = new Logger(SemanticSearchService.name);

  constructor(
    @InjectRepository(ProductEmbedding)
    private readonly embeddingRepo: Repository<ProductEmbedding>,
    private readonly embeddingService: EmbeddingService,
  ) {}

  /**
   * Perform semantic similarity search using pgvector's cosine distance operator.
   * Returns products ordered by semantic similarity to the query.
   */
  async search(
    query: string,
    limit: number = 10,
    filters?: ExtractedFilters,
    similarityThreshold: number = 0.3,
  ): Promise<ScoredProduct[]> {
    // 1. Embed the query text
    const queryEmbedding = await this.embeddingService.embedText(query);
    const embeddingStr = `[${queryEmbedding.join(",")}]`;

    // 2. Build the pgvector similarity query
    // Using cosine distance: 1 - (embedding <=> query) gives cosine similarity
    let queryBuilder = `
      SELECT 
        pe.product_id as "productId",
        p.name,
        p.price,
        p.image,
        p.description,
        p.rating,
        p.reviews,
        c.name as "category",
        1 - (pe.embedding::vector <=> $1::vector) as similarity
      FROM product_embeddings pe
      JOIN products p ON p.id = pe.product_id
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE 1=1
    `;
    const params: any[] = [embeddingStr];
    let paramIndex = 2;

    // 3. Apply optional filters
    if (filters?.category) {
      queryBuilder += ` AND c.name = $${paramIndex}`;
      params.push(filters.category);
      paramIndex++;
    }
    if (filters?.minPrice !== undefined) {
      queryBuilder += ` AND p.price >= $${paramIndex}`;
      params.push(filters.minPrice);
      paramIndex++;
    }
    if (filters?.maxPrice !== undefined) {
      queryBuilder += ` AND p.price <= $${paramIndex}`;
      params.push(filters.maxPrice);
      paramIndex++;
    }
    if (filters?.minRating !== undefined) {
      queryBuilder += ` AND p.rating >= $${paramIndex}`;
      params.push(filters.minRating);
      paramIndex++;
    }

    // 4. Filter by similarity threshold, order by similarity
    queryBuilder += ` AND 1 - (pe.embedding::vector <=> $1::vector) >= $${paramIndex}`;
    params.push(similarityThreshold);

    queryBuilder += ` ORDER BY similarity DESC LIMIT $${paramIndex + 1}`;
    params.push(limit);

    try {
      const results = await this.embeddingRepo.query(queryBuilder, params);

      return results.map((row: any) => ({
        productId: row.productId,
        name: row.name,
        price: row.price,
        category: row.category || "Uncategorized",
        image: row.image,
        description: row.description,
        rating: parseFloat(row.rating) || 0,
        reviews: row.reviews || 0,
        score: parseFloat(row.similarity),
        matchReason: `Semantic similarity: ${(parseFloat(row.similarity) * 100).toFixed(0)}%`,
      }));
    } catch (error) {
      this.logger.error(`Semantic search failed: ${error.message}`);
      return [];
    }
  }
}
