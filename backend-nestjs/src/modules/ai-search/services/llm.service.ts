import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AiConfig } from "../entities/ai-config.entity";

@Injectable()
export class LlmService implements OnModuleInit {
  private readonly logger = new Logger(LlmService.name);
  private model: GenerativeModel;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(AiConfig)
    private readonly aiConfigRepo: Repository<AiConfig>,
  ) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>("GEMINI_API_KEY");
    const modelName =
      this.configService.get<string>("AI_SEARCH_LLM_MODEL") ||
      "gemini-2.0-flash";

    if (!apiKey || apiKey === "your-gemini-api-key-here") {
      this.logger.warn(
        "GEMINI_API_KEY is not set. LLM features will not work.",
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey || "");
    this.model = genAI.getGenerativeModel({ model: modelName });
    this.logger.log(`LlmService initialized: model=${modelName}`);
  }

  /**
   * Generate a text completion from the LLM.
   */
  async generate(prompt: string): Promise<string> {
    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response;
      return response.text();
    } catch (error) {
      this.logger.error(`LLM generation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate a structured JSON response from the LLM.
   * Attempts to parse the response as JSON; falls back to raw text.
   */
  async generateJSON<T>(prompt: string): Promise<T> {
    const text = await this.generate(prompt);
    try {
      // Extract JSON from potential markdown code blocks
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = jsonMatch ? jsonMatch[1].trim() : text.trim();
      return JSON.parse(jsonStr) as T;
    } catch {
      this.logger.warn(`Failed to parse LLM response as JSON: ${text}`);
      throw new Error("LLM returned invalid JSON");
    }
  }

  /**
   * Answer a product question given context about matching products.
   */
  async answerProductQuestion(
    question: string,
    productContext: string,
  ): Promise<string> {
    const aiConf = await this.aiConfigRepo.findOne({
      where: { key: "SYSTEM_ASSISTANT_PROMPT" },
    });
    const promptTemplate = aiConf
      ? aiConf.prompt
      : `You are a helpful e-commerce shopping assistant. Answer the customer's question based on the available products below.

Be concise, friendly, and helpful. If no products match well, say so honestly.
Always mention specific product names and prices when recommending.
Use ₹ for currency.

AVAILABLE PRODUCTS:
{products}

CUSTOMER QUESTION: {query}

ANSWER:`;

    const prompt = promptTemplate
      .replace("{products}", productContext)
      .replace("{query}", question);

    return this.generate(prompt);
  }
}
