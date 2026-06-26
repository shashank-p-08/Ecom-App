export interface User {
  id: number;
  name: string;
  email: string;
}

export interface CartItem {
  id: number;
  product_id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  name: string;
  image: string;
}

export interface Order {
  id: number;
  user_id: number;
  total: number;
  status: string;
  shipping_address?: string;
  payment_method?: string;
  created_at: string;
  items: OrderItem[];
}

export interface WishlistItem {
  id: number;
  product_id: number;
  name: string;
  price: number;
  image: string;
  category: string;
}

export interface Address {
  id: number;
  label: string;
  address: string;
  is_default: boolean;
}

export interface CouponDiscount {
  code: string;
  type: 'percent' | 'flat';
  value: number;
  label: string;
}
