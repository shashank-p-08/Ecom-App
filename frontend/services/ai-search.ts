import { fetchWithAuth } from './api';

export interface SearchFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  limit?: number;
}

export interface ScoredProduct {
  productId: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  rating: number;
  reviews: number;
  score: number;
  matchReason: string;
}

export interface SearchResult {
  results: ScoredProduct[];
  query: string;
  intent: string;
  filters: Record<string, any>;
  totalResults: number;
  latencyMs: number;
}

export interface AskResult {
  answer: string;
  relatedProducts: ScoredProduct[];
  query: string;
  latencyMs: number;
}

export interface SuggestResult {
  suggestions: string[];
  query: string;
}

export const aiSearchAPI = {
  /**
   * AI-powered product search with natural language queries.
   * Supports queries like "comfortable shoes under 5000" or "best rated electronics".
   */
  search: (query: string, filters?: SearchFilters): Promise<SearchResult> =>
    fetchWithAuth('/ai-search', {
      method: 'POST',
      body: JSON.stringify({ query, ...filters }),
    }),

  /**
   * Conversational Q&A about products.
   * Ask questions like "What's the best headphone for music?"
   */
  ask: (question: string): Promise<AskResult> =>
    fetchWithAuth('/ai-search/ask', {
      method: 'POST',
      body: JSON.stringify({ query: question }),
    }),

  /**
   * Search autocomplete suggestions.
   * Returns matching suggestions for partial query input.
   */
  suggest: (partial: string): Promise<SuggestResult> =>
    fetchWithAuth('/ai-search/suggest', {
      method: 'POST',
      body: JSON.stringify({ query: partial }),
    }),
};
