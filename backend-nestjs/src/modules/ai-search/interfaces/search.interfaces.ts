/**
 * AI Search — Shared interfaces and types
 */

export interface ExtractedFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sortBy?: "price_asc" | "price_desc" | "rating" | "relevance";
}

export type SearchIntent = "semantic" | "filter" | "hybrid" | "conversational";

export interface ClassifiedQuery {
  intent: SearchIntent;
  filters: ExtractedFilters;
  cleanedQuery: string; // query with filter tokens removed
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
  score: number; // 0–1 relevance score
  matchReason: string;
}

export interface SearchResult {
  results: ScoredProduct[];
  query: string;
  intent: SearchIntent;
  filters: ExtractedFilters;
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
