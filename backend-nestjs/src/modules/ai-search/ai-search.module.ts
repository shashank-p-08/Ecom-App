import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Product } from "../products/entities/product.entity";
import { Category } from "../categories/entities/category.entity";
import { ProductEmbedding } from "./entities/product-embedding.entity";
import { SearchLog } from "./entities/search-log.entity";
import { AiConfig } from "./entities/ai-config.entity";
import { AiSearchController } from "./ai-search.controller";
import { AiSearchService } from "./ai-search.service";
import { EmbeddingService } from "./services/embedding.service";
import { LlmService } from "./services/llm.service";
import { QueryRouterService } from "./services/query-router.service";
import { SemanticSearchService } from "./services/semantic-search.service";
import { SqlAgentService } from "./services/sql-agent.service";
import { RerankService } from "./services/rerank.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      Category,
      ProductEmbedding,
      SearchLog,
      AiConfig,
    ]),
  ],
  controllers: [AiSearchController],
  providers: [
    AiSearchService,
    EmbeddingService,
    LlmService,
    QueryRouterService,
    SemanticSearchService,
    SqlAgentService,
    RerankService,
  ],
  exports: [AiSearchService],
})
export class AiSearchModule {}
