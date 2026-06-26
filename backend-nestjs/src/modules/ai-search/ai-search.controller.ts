import { Body, Controller, Post, Req } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBody, ApiBearerAuth } from "@nestjs/swagger";
import { AiSearchService } from "./ai-search.service";
import { AiSearchDto, AiAskDto, AiSuggestDto } from "./dto/search.dto";

@ApiTags("AI Search")
@Controller("ai-search")
export class AiSearchController {
  constructor(private readonly aiSearchService: AiSearchService) {}

  @Post()
  @ApiOperation({
    summary: "AI-powered product search",
    description:
      'Accepts a natural language query and returns semantically relevant products. Supports hybrid search with automatic filter extraction from queries like "shoes under 5000".',
  })
  @ApiBody({ type: AiSearchDto })
  async search(@Body() dto: AiSearchDto, @Req() req: any) {
    const userId = req.user?.id || null;
    return this.aiSearchService.search(dto, userId);
  }

  @Post("ask")
  @ApiOperation({
    summary: "Ask a question about products",
    description:
      'Conversational Q&A endpoint. Ask questions like "What\'s the best headphone for music?" and get a natural language answer with product recommendations.',
  })
  @ApiBody({ type: AiAskDto })
  async ask(@Body() dto: AiAskDto, @Req() req: any) {
    const userId = req.user?.id || null;
    return this.aiSearchService.ask(dto, userId);
  }

  @Post("suggest")
  @ApiOperation({
    summary: "Search suggestions / autocomplete",
    description:
      "Returns search suggestions based on partial query input for autocomplete functionality.",
  })
  @ApiBody({ type: AiSuggestDto })
  async suggest(@Body() dto: AiSuggestDto) {
    return this.aiSearchService.suggest(dto);
  }
}
