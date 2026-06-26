import { Injectable, Logger } from "@nestjs/common";
import {
  ClassifiedQuery,
  ExtractedFilters,
  SearchIntent,
} from "../interfaces/search.interfaces";
import { LlmService } from "./llm.service";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AiConfig } from "../entities/ai-config.entity";

@Injectable()
export class QueryRouterService {
  private readonly logger = new Logger(QueryRouterService.name);

  // Category keywords for quick heuristic matching
  private readonly categoryKeywords: Record<string, string[]> = {
    Electronics: [
      "electronic",
      "electronics",
      "headphone",
      "headphones",
      "speaker",
      "laptop",
      "mouse",
      "watch",
      "smartwatch",
      "bluetooth",
      "wireless",
      "tech",
      "gadget",
      "device",
    ],
    Clothing: [
      "clothing",
      "clothes",
      "shirt",
      "tshirt",
      "t-shirt",
      "jacket",
      "denim",
      "backpack",
      "bag",
      "sunglasses",
      "fashion",
      "wear",
      "outfit",
      "apparel",
    ],
    Home: [
      "home",
      "house",
      "lamp",
      "desk",
      "coffee",
      "plant",
      "pot",
      "kitchen",
      "decor",
      "furniture",
    ],
    Sports: [
      "sport",
      "sports",
      "fitness",
      "workout",
      "exercise",
      "running",
      "yoga",
      "shoes",
      "dumbbell",
      "gym",
      "training",
      "athletic",
    ],
    Books: [
      "book",
      "books",
      "novel",
      "reading",
      "read",
      "self-help",
      "literature",
      "bestseller",
    ],
  };

  constructor(
    private readonly llmService: LlmService,
    @InjectRepository(AiConfig)
    private readonly aiConfigRepo: Repository<AiConfig>,
  ) {}

  /**
   * Classify user intent and extract filters from a natural language query.
   * Uses fast heuristics first; falls back to LLM for ambiguous queries.
   */
  async classify(query: string): Promise<ClassifiedQuery> {
    const lowerQuery = query.toLowerCase().trim();
    const filters = this.extractFiltersHeuristic(lowerQuery);
    const intent = this.determineIntent(lowerQuery, filters);

    // Remove filter tokens from query for cleaner semantic search
    const cleanedQuery = this.removeFilterTokens(lowerQuery, filters);

    this.logger.debug(
      `Classified query="${query}" → intent=${intent}, filters=${JSON.stringify(filters)}, cleaned="${cleanedQuery}"`,
    );

    return { intent, filters, cleanedQuery };
  }

  /**
   * Use LLM for complex query classification (fallback).
   */
  async classifyWithLLM(query: string): Promise<ClassifiedQuery> {
    try {
      const aiConf = await this.aiConfigRepo.findOne({
        where: { key: "QUERY_ROUTER_PROMPT" },
      });
      const promptTemplate = aiConf
        ? aiConf.prompt
        : `Classify this e-commerce search query and extract any filters.

Query: "{query}"

Available categories: Electronics, Clothing, Home, Sports, Books

Return ONLY valid JSON (no markdown, no explanation):
{
  "intent": "semantic" | "filter" | "hybrid" | "conversational",
  "filters": {
    "category": string | null,
    "minPrice": number | null,
    "maxPrice": number | null,
    "minRating": number | null,
    "sortBy": "price_asc" | "price_desc" | "rating" | "relevance" | null
  },
  "cleanedQuery": "query with filter words removed"
}`;
      const prompt = promptTemplate.replace("{query}", query);

      return await this.llmService.generateJSON<ClassifiedQuery>(prompt);
    } catch {
      // Fallback to heuristic
      this.logger.warn("LLM classification failed, using heuristic fallback");
      return this.classify(query);
    }
  }

  /**
   * Extract price, category, and rating filters using regex/keyword patterns.
   */
  private extractFiltersHeuristic(query: string): ExtractedFilters {
    const filters: ExtractedFilters = {};

    // Price extraction patterns
    const underPriceMatch = query.match(
      /(?:under|below|less than|cheaper than|within|upto|up to|max)\s*(?:₹|rs\.?|inr)?\s*(\d+)/i,
    );
    if (underPriceMatch) {
      filters.maxPrice = parseInt(underPriceMatch[1], 10);
    }

    const overPriceMatch = query.match(
      /(?:over|above|more than|at least|min|minimum)\s*(?:₹|rs\.?|inr)?\s*(\d+)/i,
    );
    if (overPriceMatch) {
      filters.minPrice = parseInt(overPriceMatch[1], 10);
    }

    const priceRangeMatch = query.match(
      /(?:₹|rs\.?|inr)?\s*(\d+)\s*(?:to|-)\s*(?:₹|rs\.?|inr)?\s*(\d+)/i,
    );
    if (priceRangeMatch) {
      filters.minPrice = parseInt(priceRangeMatch[1], 10);
      filters.maxPrice = parseInt(priceRangeMatch[2], 10);
    }

    // Category extraction
    for (const [category, keywords] of Object.entries(this.categoryKeywords)) {
      if (keywords.some((kw) => query.includes(kw))) {
        filters.category = category;
        break;
      }
    }

    // Rating extraction
    const ratingMatch = query.match(
      /(?:rating|rated)\s*(?:above|over|at least|>|>=)?\s*(\d(?:\.\d)?)/i,
    );
    if (ratingMatch) {
      filters.minRating = parseFloat(ratingMatch[1]);
    }
    if (
      query.includes("best rated") ||
      query.includes("top rated") ||
      query.includes("highest rated")
    ) {
      filters.minRating = filters.minRating || 4.0;
      filters.sortBy = "rating";
    }

    // Sort extraction
    if (query.includes("cheapest") || query.includes("lowest price")) {
      filters.sortBy = "price_asc";
    } else if (
      query.includes("most expensive") ||
      query.includes("highest price")
    ) {
      filters.sortBy = "price_desc";
    }

    return filters;
  }

  /**
   * Determine intent based on query characteristics and extracted filters.
   */
  private determineIntent(
    query: string,
    filters: ExtractedFilters,
  ): SearchIntent {
    const hasFilters = Object.keys(filters).length > 0;

    // Conversational patterns
    const conversationalPatterns = [
      "what",
      "which",
      "can you",
      "should i",
      "recommend",
      "suggest",
      "help me",
      "looking for",
      "i need",
      "i want",
      "tell me",
      "compare",
      "difference",
      "best",
    ];
    const isConversational = conversationalPatterns.some((p) =>
      query.includes(p),
    );

    if (isConversational && !hasFilters) {
      return "semantic"; // treat as semantic, handle conversationally in response
    }

    if (hasFilters && query.split(/\s+/).length <= 3) {
      return "filter"; // short query with clear filters → pure SQL
    }

    if (hasFilters) {
      return "hybrid"; // has both semantic meaning and filters
    }

    return "semantic"; // default to semantic search
  }

  /**
   * Remove filter-related tokens from query for cleaner embedding.
   */
  private removeFilterTokens(query: string, filters: ExtractedFilters): string {
    let cleaned = query;

    // Remove price patterns
    cleaned = cleaned.replace(
      /(?:under|below|less than|cheaper than|within|upto|up to|max|over|above|more than|at least|min|minimum)\s*(?:₹|rs\.?|inr)?\s*\d+/gi,
      "",
    );
    cleaned = cleaned.replace(
      /(?:₹|rs\.?|inr)?\s*\d+\s*(?:to|-)\s*(?:₹|rs\.?|inr)?\s*\d+/gi,
      "",
    );

    // Remove rating patterns
    cleaned = cleaned.replace(
      /(?:rating|rated)\s*(?:above|over|at least|>|>=)?\s*\d(?:\.\d)?/gi,
      "",
    );

    // Remove sort patterns
    cleaned = cleaned.replace(
      /cheapest|lowest price|most expensive|highest price/gi,
      "",
    );

    // Clean up whitespace
    cleaned = cleaned.replace(/\s+/g, " ").trim();

    // If cleaned is too short, return original
    return cleaned.length >= 2 ? cleaned : query;
  }
}
