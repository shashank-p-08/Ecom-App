import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Get API URL from environment variables
// Falls back to local network IP for development
export const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://192.168.1.70:5000/api';

// Log API URL in development for debugging
if (__DEV__) {
  console.log('===========================================');
  console.log('🌐 API URL:', API_URL);
  console.log('📦 Constants.expoConfig?.extra:', Constants.expoConfig?.extra);
  console.log('===========================================');
}

// Helper to get auth token
const getToken = async () => {
  return await AsyncStorage.getItem('token');
};

// Custom error class for API errors
export class APIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// Generic fetch with auth and better error handling
export const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  const token = await getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const url = `${API_URL}${endpoint}`;
    console.log('🔵 API Request:', options.method || 'GET', url);
    
    const response = await fetch(url, {
      ...options,
      headers,
      // Add timeout using AbortController if provided in options
      signal: options.signal,
    });
    
    console.log('🟢 API Response:', response.status, url);

    // Handle different error statuses
    if (!response.ok) {
      let errorMessage = 'Something went wrong';
      let errorCode = 'UNKNOWN_ERROR';

      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
        errorCode = errorData.code || errorCode;
      } catch {
        // If response is not JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }

      // Handle specific status codes
      if (response.status === 401) {
        // Token expired or invalid - clear token
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        throw new APIError('Session expired. Please login again.', 401, 'UNAUTHORIZED');
      }

      if (response.status === 403) {
        throw new APIError('You do not have permission to perform this action.', 403, 'FORBIDDEN');
      }

      if (response.status === 404) {
        throw new APIError('The requested resource was not found.', 404, 'NOT_FOUND');
      }

      if (response.status >= 500) {
        throw new APIError('Server error. Please try again later.', response.status, 'SERVER_ERROR');
      }

      throw new APIError(errorMessage, response.status, errorCode);
    }

    return response.json();
  } catch (error) {
    // Handle network errors
    console.error('🔴 API Error:', error);
    
    if (error instanceof APIError) {
      throw error;
    }

    if (error instanceof Error) {
      console.error('🔴 Error details:', error.message, error.name);
      // Check for network/timeout errors
      if (error.name === 'AbortError') {
        throw new APIError('Request cancelled', 0, 'CANCELLED');
      }
      if (error.message.includes('Network request failed')) {
        throw new APIError('Network error. Please check your connection.', 0, 'NETWORK_ERROR');
      }
    }

    // Re-throw unknown errors
    throw new APIError('An unexpected error occurred', 0, 'UNKNOWN_ERROR');
  }
};

// Auth APIs
export const authAPI = {
  register: (name: string, email: string, password: string) =>
    fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  googleAuth: (name: string, email: string, googleId: string) =>
    fetchWithAuth('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ name, email, googleId }),
    }),
};

// Product APIs
export const productAPI = {
  getAll: () => fetchWithAuth('/products'),
  getById: (id: number) => fetchWithAuth(`/products/${id}`),
  getByCategory: (category: string) => fetchWithAuth(`/products/category/${category}`),
  getCategories: () => fetchWithAuth('/categories'),
};

// Cart APIs
export const cartAPI = {
  get: () => fetchWithAuth('/cart'),
  add: (product_id: number, quantity: number = 1) =>
    fetchWithAuth('/cart', {
      method: 'POST',
      body: JSON.stringify({ product_id, quantity }),
    }),
  update: (id: number, quantity: number) =>
    fetchWithAuth(`/cart/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    }),
  remove: (id: number) =>
    fetchWithAuth(`/cart/${id}`, {
      method: 'DELETE',
    }),
  clear: () =>
    fetchWithAuth('/cart', {
      method: 'DELETE',
    }),
};

// Wishlist APIs
export const wishlistAPI = {
  get: () => fetchWithAuth('/wishlist'),
  add: (product_id: number) =>
    fetchWithAuth('/wishlist', {
      method: 'POST',
      body: JSON.stringify({ product_id }),
    }),
  remove: (id: number) =>
    fetchWithAuth(`/wishlist/${id}`, {
      method: 'DELETE',
    }),
};

// Order APIs
export const orderAPI = {
  get: () => fetchWithAuth('/orders'),
  create: (orderData: any) =>
    fetchWithAuth('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    }),
  cancel: (id: number) =>
    fetchWithAuth(`/orders/${id}`, {
      method: 'DELETE',
    }),
};

// Address APIs
export const addressAPI = {
  get: () => fetchWithAuth('/addresses'),
  add: (data: any) =>
    fetchWithAuth('/addresses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: any) =>
    fetchWithAuth(`/addresses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  remove: (id: number) =>
    fetchWithAuth(`/addresses/${id}`, {
      method: 'DELETE',
    }),
};

// Payment Method APIs
export const paymentMethodAPI = {
  get: () => fetchWithAuth('/payment-methods'),
  add: (data: any) =>
    fetchWithAuth('/payment-methods', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: any) =>
    fetchWithAuth(`/payment-methods/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  remove: (id: number) =>
    fetchWithAuth(`/payment-methods/${id}`, {
      method: 'DELETE',
    }),
};

// Return/Refund APIs
export const returnAPI = {
  get: () => fetchWithAuth('/returns'),
  request: (data: any) =>
    fetchWithAuth('/returns', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Stripe Payment APIs
export const stripeAPI = {
  getConfig: () => fetchWithAuth('/stripe/config'),
  createPaymentIntent: (amount: number) =>
    fetchWithAuth('/create-payment-intent', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),
  confirmPayment: (data: any) =>
    fetchWithAuth('/confirm-payment', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  chargeCard: (data: any) =>
    fetchWithAuth('/charge-card', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Payment APIs (for existing payment methods in cart)

// Profile API
export const profileAPI = {
  get: () => fetchWithAuth('/profile'),
  update: (data: any) =>
    fetchWithAuth('/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
