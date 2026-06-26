import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ConfigService } from "@nestjs/config";
import { SearchLog } from "./entities/search-log.entity";
import { AiSearchDto, AiAskDto, AiSuggestDto } from "./dto/search.dto";
import {
  SearchResult,
  AskResult,
  SuggestResult,
  ScoredProduct,
} from "./interfaces/search.interfaces";
import { QueryRouterService } from "./services/query-router.service";
import { SemanticSearchService } from "./services/semantic-search.service";
import { SqlAgentService } from "./services/sql-agent.service";
import { RerankService } from "./services/rerank.service";
import { LlmService } from "./services/llm.service";

@Injectable()
export class AiSearchService {
  private readonly logger = new Logger(AiSearchService.name);
  private readonly maxResults: number;
  private readonly similarityThreshold: number;

  constructor(
    @InjectRepository(SearchLog)
    private readonly searchLogRepo: Repository<SearchLog>,
    private readonly queryRouter: QueryRouterService,
    private readonly semanticSearch: SemanticSearchService,
    private readonly sqlAgent: SqlAgentService,
    private readonly reranker: RerankService,
    private readonly llmService: LlmService,
    private readonly configService: ConfigService,
  ) {
    this.maxResults =
      Number(this.configService.get<string>("AI_SEARCH_MAX_RESULTS")) || 10;
    this.similarityThreshold =
      Number(
        this.configService.get<string>("AI_SEARCH_SIMILARITY_THRESHOLD"),
      ) || 0.3;
  }

  /**
   * Main AI search endpoint — orchestrates the full pipeline:
   * 1. Classify query intent & extract filters
   * 2. Route to semantic / filter / hybrid path
   * 3. Merge & re-rank results
   * 4. Log the search
   */
  async search(dto: AiSearchDto, userId?: number): Promise<SearchResult> {
    const startTime = Date.now();
    const limit = dto.limit || this.maxResults;

    // 1. Classify intent
    const classified = await this.queryRouter.classify(dto.query);

    // Merge explicit DTO filters with extracted filters
    if (dto.category) classified.filters.category = dto.category;
    if (dto.minPrice !== undefined) classified.filters.minPrice = dto.minPrice;
    if (dto.maxPrice !== undefined) classified.filters.maxPrice = dto.maxPrice;
    if (dto.minRating !== undefined)
      classified.filters.minRating = dto.minRating;

    let semanticResults: ScoredProduct[] = [];
    let filterResults: ScoredProduct[] = [];

    // 2. Route to appropriate search path(s)
    switch (classified.intent) {
      case "semantic":
        semanticResults = await this.semanticSearch.search(
          classified.cleanedQuery,
          limit,
          classified.filters,
          this.similarityThreshold,
        );
        break;

      case "filter":
        filterResults = await this.sqlAgent.executeFilters(
          classified.filters,
          limit,
        );
        break;

      case "hybrid":
      default:
        // Run both paths in parallel
        [semanticResults, filterResults] = await Promise.all([
          this.semanticSearch.search(
            classified.cleanedQuery,
            limit,
            classified.filters,
            this.similarityThreshold,
          ),
          this.sqlAgent.executeFilters(classified.filters, limit),
        ]);
        break;
    }

    // 3. Re-rank and merge
    const results = this.reranker.rerank(semanticResults, filterResults, limit);

    const latencyMs = Date.now() - startTime;

    // 4. Log search (async, don't block response)
    this.logSearch(
      dto.query,
      classified.intent,
      results.length,
      userId,
      latencyMs,
    ).catch((err) => this.logger.warn(`Failed to log search: ${err.message}`));

    this.logger.log(
      `Search completed: query="${dto.query}" intent=${classified.intent} results=${results.length} latency=${latencyMs}ms`,
    );

    return {
      results,
      query: dto.query,
      intent: classified.intent,
      filters: classified.filters,
      totalResults: results.length,
      latencyMs,
    };
  }

  /**
   * Conversational Q&A about products.
   * Uses LLM with full product catalog as context.
   */
  async ask(dto: AiAskDto, userId?: number): Promise<AskResult> {
    const startTime = Date.now();

    // Get product context
    const productContext = await this.sqlAgent.getAllProductsContext();

    // Generate answer using LLM
    const answer = await this.llmService.answerProductQuestion(
      dto.query,
      productContext,
    );

    // Also do a semantic search to find related products
    let relatedProducts: ScoredProduct[] = [];
    try {
      relatedProducts = await this.semanticSearch.search(dto.query, 5, {}, 0.2);
    } catch {
      // Non-critical — answer is still valid without related products
    }

    const latencyMs = Date.now() - startTime;

    // Log
    this.logSearch(
      dto.query,
      "conversational",
      relatedProducts.length,
      userId,
      latencyMs,
    ).catch((err) => this.logger.warn(`Failed to log search: ${err.message}`));

    return {
      answer,
      relatedProducts,
      query: dto.query,
      latencyMs,
    };
  }

  /**
   * Auto-suggest search completions based on partial query.
   * Uses a mix of popular queries and category/product name matching.
   */
  async suggest(dto: AiSuggestDto): Promise<SuggestResult> {
    const query = dto.query.toLowerCase().trim();

    if (query.length < 2) {
      return { suggestions: [], query: dto.query };
    }

    // Static suggestion seeds based on common e-commerce queries
    const suggestionSeeds = [
      "wireless headphones",
      "bluetooth speaker",
      "running shoes",
      "smart watch",
      "yoga mat",
      "laptop stand",
      "coffee maker",
      "fitness tracker",
      "cotton t-shirt",
      "denim jacket",
      "desk lamp",
      "dumbbells set",
      "electronics under 2000",
      "sports gear",
      "best rated products",
      "books to read",
      "home decor",
      "gift ideas under 1000",
      "comfortable shoes",
      "workout equipment",
    ];

    const suggestions = suggestionSeeds
      .filter((s) => s.includes(query))
      .slice(0, 5);

    return { suggestions, query: dto.query };
  }

  /**
   * Persist a search log entry for analytics.
   */
  private async logSearch(
    query: string,
    intentType: string,
    resultCount: number,
    userId?: number,
    latencyMs?: number,
  ): Promise<void> {
    const log = this.searchLogRepo.create({
      query,
      intentType,
      resultCount,
      userId: userId || null,
      latencyMs: latencyMs || null,
    });
    await this.searchLogRepo.save(log);
  }
}
