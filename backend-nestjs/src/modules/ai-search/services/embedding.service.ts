import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GoogleGenerativeAI } from "@google/generative-ai";

@Injectable()
export class EmbeddingService implements OnModuleInit {
  private readonly logger = new Logger(EmbeddingService.name);
  private genAI: GoogleGenerativeAI;
  private model: string;
  private dimensions: number;

  // Simple LRU-style cache for query embeddings
  private cache = new Map<string, { embedding: number[]; timestamp: number }>();
  private readonly CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_CACHE_SIZE = 500;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>("GEMINI_API_KEY");
    if (!apiKey || apiKey === "your-gemini-api-key-here") {
      this.logger.warn(
        "GEMINI_API_KEY is not set. AI search will not work until a valid key is provided.",
      );
    }
    this.genAI = new GoogleGenerativeAI(apiKey || "");
    this.model =
      this.configService.get<string>("AI_SEARCH_EMBEDDING_MODEL") ||
      "text-embedding-004";
    this.dimensions =
      Number(
        this.configService.get<string>("AI_SEARCH_EMBEDDING_DIMENSIONS"),
      ) || 768;
    this.logger.log(
      `EmbeddingService initialized: model=${this.model}, dimensions=${this.dimensions}`,
    );
  }

  /**
   * Generate an embedding vector for a single text string.
   */
  async embedText(text: string): Promise<number[]> {
    // Check cache first
    const cached = this.cache.get(text);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL_MS) {
      return cached.embedding;
    }

    try {
      const embeddingModel = this.genAI.getGenerativeModel({
        model: this.model,
      });
      const result = await embeddingModel.embedContent(text);
      const embedding = result.embedding.values.slice(0, 768);

      // Store in cache
      if (this.cache.size >= this.MAX_CACHE_SIZE) {
        // Remove oldest entry
        const firstKey = this.cache.keys().next().value;
        if (firstKey) this.cache.delete(firstKey);
      }
      this.cache.set(text, { embedding, timestamp: Date.now() });

      return embedding;
    } catch (error) {
      this.logger.error(`Failed to embed text: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate embeddings for multiple texts in batch.
   */
  async embedBatch(texts: string[]): Promise<number[][]> {
    const results: number[][] = [];
    // Process in chunks of 5 to avoid rate limits
    const chunkSize = 5;
    for (let i = 0; i < texts.length; i += chunkSize) {
      const chunk = texts.slice(i, i + chunkSize);
      const embeddings = await Promise.all(
        chunk.map((text) => this.embedText(text)),
      );
      results.push(...embeddings);

      // Small delay between chunks to respect rate limits
      if (i + chunkSize < texts.length) {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }
    return results;
  }

  /**
   * Format a product into the text string used for embedding.
   */
  buildProductEmbeddingText(product: {
    name: string;
    description: string;
    category: string;
    price: number;
    rating?: number;
    reviews?: number;
  }): string {
    const parts = [
      product.name,
      product.description,
      `Category: ${product.category}`,
      `Price: ₹${product.price}`,
    ];
    if (product.rating) {
      parts.push(`Rating: ${product.rating}/5`);
    }
    if (product.reviews) {
      parts.push(`${product.reviews} reviews`);
    }
    return parts.join(". ");
  }
}
