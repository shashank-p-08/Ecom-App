import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Product } from "../../products/entities/product.entity";
import { Category } from "../../categories/entities/category.entity";
import {
  ExtractedFilters,
  ScoredProduct,
} from "../interfaces/search.interfaces";

@Injectable()
export class SqlAgentService {
  private readonly logger = new Logger(SqlAgentService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  /**
   * Execute structured filter queries against the product database.
   * Converts extracted filters into SQL WHERE clauses.
   */
  async executeFilters(
    filters: ExtractedFilters,
    limit: number = 20,
  ): Promise<ScoredProduct[]> {
    try {
      const qb = this.productRepo
        .createQueryBuilder("p")
        .leftJoinAndSelect("p.categoryRelation", "c");

      if (filters.category) {
        qb.andWhere("c.name = :category", { category: filters.category });
      }

      if (filters.minPrice !== undefined) {
        qb.andWhere("p.price >= :minPrice", { minPrice: filters.minPrice });
      }

      if (filters.maxPrice !== undefined) {
        qb.andWhere("p.price <= :maxPrice", { maxPrice: filters.maxPrice });
      }

      if (filters.minRating !== undefined) {
        qb.andWhere("p.rating >= :minRating", { minRating: filters.minRating });
      }

      // Apply sorting
      switch (filters.sortBy) {
        case "price_asc":
          qb.orderBy("p.price", "ASC");
          break;
        case "price_desc":
          qb.orderBy("p.price", "DESC");
          break;
        case "rating":
          qb.orderBy("p.rating", "DESC");
          break;
        default:
          qb.orderBy("p.rating", "DESC").addOrderBy("p.reviews", "DESC");
      }

      qb.take(limit);

      const products = await qb.getMany();

      return products.map((p) => ({
        productId: p.id,
        name: p.name,
        price: p.price,
        category: p.categoryRelation?.name || "Uncategorized",
        image: p.image,
        description: p.description || "",
        rating: Number(p.rating) || 0,
        reviews: p.reviews || 0,
        score: 0.5, // Base score for filter-only matches
        matchReason: this.buildFilterMatchReason(filters),
      }));
    } catch (error) {
      this.logger.error(`SQL filter query failed: ${error.message}`);
      return [];
    }
  }

  /**
   * Get all products for context (used by conversational/ask endpoint).
   */
  async getAllProductsContext(): Promise<string> {
    const products = await this.productRepo.find({
      relations: ["categoryRelation"],
      order: { rating: "DESC" },
    });

    return products
      .map(
        (p) =>
          `- ${p.name}: ₹${p.price}, Category: ${p.categoryRelation?.name || "N/A"}, Rating: ${p.rating}/5 (${p.reviews} reviews). ${p.description}`,
      )
      .join("\n");
  }

  private buildFilterMatchReason(filters: ExtractedFilters): string {
    const reasons: string[] = [];
    if (filters.category) reasons.push(`Category: ${filters.category}`);
    if (filters.maxPrice) reasons.push(`Under ₹${filters.maxPrice}`);
    if (filters.minPrice) reasons.push(`Above ₹${filters.minPrice}`);
    if (filters.minRating) reasons.push(`Rating ≥ ${filters.minRating}`);
    return reasons.length > 0
      ? `Matched filters: ${reasons.join(", ")}`
      : "Matched by relevance";
  }
}
