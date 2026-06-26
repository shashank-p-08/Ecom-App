import { Injectable, Logger } from "@nestjs/common";
import { ScoredProduct } from "../interfaces/search.interfaces";

@Injectable()
export class RerankService {
  private readonly logger = new Logger(RerankService.name);

  /**
   * Merge and re-rank results from semantic search and SQL filter paths.
   *
   * Scoring formula:
   *   finalScore = 0.6 * semanticScore + 0.2 * normalizedRating + 0.1 * normalizedReviews + 0.1 * filterBoost
   */
  rerank(
    semanticResults: ScoredProduct[],
    filterResults: ScoredProduct[],
    limit: number = 10,
  ): ScoredProduct[] {
    // Build a map of all unique products by ID
    const productMap = new Map<number, ScoredProduct>();

    // Add semantic results first (they have real similarity scores)
    for (const result of semanticResults) {
      productMap.set(result.productId, { ...result });
    }

    // Merge filter results — if product already exists, boost its score
    for (const result of filterResults) {
      const existing = productMap.get(result.productId);
      if (existing) {
        // Product matched both paths → boost
        existing.score = Math.min(1, existing.score + 0.15);
        existing.matchReason += " + Filter match";
      } else {
        productMap.set(result.productId, { ...result });
      }
    }

    // Calculate final scores
    const allProducts = Array.from(productMap.values());
    const maxReviews = Math.max(...allProducts.map((p) => p.reviews || 1), 1);

    const scored = allProducts.map((product) => {
      const semanticScore = product.score;
      const normalizedRating = (product.rating || 0) / 5;
      const normalizedReviews = (product.reviews || 0) / maxReviews;
      const filterBoost = product.matchReason.includes("Filter match") ? 1 : 0;

      const finalScore =
        0.6 * semanticScore +
        0.2 * normalizedRating +
        0.1 * normalizedReviews +
        0.1 * filterBoost;

      return {
        ...product,
        score: Math.round(finalScore * 1000) / 1000, // 3 decimal places
      };
    });

    // Sort by final score descending
    scored.sort((a, b) => b.score - a.score);

    return scored.slice(0, limit);
  }
}
