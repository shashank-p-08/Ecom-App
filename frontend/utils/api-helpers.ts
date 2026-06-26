/**
 * API Helper utilities for handling requests with cancellation support
 */

// Create an AbortController for request cancellation
export const createAbortController = () => {
  return new AbortController();
};

// Request timeout helper
export const createTimeoutSignal = (timeoutMs: number = 10000): AbortSignal => {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), timeoutMs);
  return controller.signal;
};

// Combine multiple abort signals
export const combineSignals = (...signals: (AbortSignal | undefined)[]): AbortSignal => {
  const controller = new AbortController();
  
  for (const signal of signals) {
    if (signal) {
      if (signal.aborted) {
        controller.abort();
        break;
      }
      signal.addEventListener('abort', () => controller.abort());
    }
  }
  
  return controller.signal;
};

// Retry helper with exponential backoff
export const retryRequest = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry on client errors (4xx)
      if (error instanceof Error && 'status' in error) {
        const status = (error as any).status;
        if (status >= 400 && status < 500) {
          throw error;
        }
      }
      
      // Last attempt, throw the error
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Exponential backoff with jitter
      const delay = delayMs * Math.pow(2, attempt) + Math.random() * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError!;
};

// Check if error is a network error
export const isNetworkError = (error: any): boolean => {
  return (
    error?.code === 'NETWORK_ERROR' ||
    error?.message?.includes('Network request failed') ||
    error?.message?.includes('Failed to fetch')
  );
};

// Check if error is an auth error
export const isAuthError = (error: any): boolean => {
  return error?.status === 401 || error?.code === 'UNAUTHORIZED';
};

// Format error message for display
export const formatErrorMessage = (error: any): string => {
  if (error?.message) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return 'An unexpected error occurred';
};
