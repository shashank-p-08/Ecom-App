import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { addressAPI, authAPI, cartAPI, orderAPI, profileAPI, wishlistAPI } from '../services/api';

// ─── Types ───────────────────────────────────────────────────────────────────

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
  value: number;       // e.g. 10 for 10%, or 50 for ₹50
  label: string;       // display string
}

// Demo coupon definitions (client-side)
const AVAILABLE_COUPONS: Record<string, Omit<CouponDiscount, 'code'>> = {
  SAVE10: { type: 'percent', value: 10, label: '10% off' },
  FLAT50: { type: 'flat', value: 50, label: '₹50 off' },
  WELCOME20: { type: 'percent', value: 20, label: '20% off (Welcome!)' },
};

const FREE_SHIPPING_THRESHOLD = 499;
const SHIPPING_COST = 49;
const GST_RATE = 0.18;
const MAX_ITEM_QUANTITY = 10;

// ─── Context interface ──────────────────────────────────────────────────────

interface CartContextType {
  // Data
  cart: CartItem[];
  orders: Order[];
  wishlist: WishlistItem[];
  addresses: Address[];
  isAuthenticated: boolean;
  user: { id: number; name: string; email: string } | null;
  token: string | null;
  loading: boolean;

  // Coupon
  appliedCoupon: CouponDiscount | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;

  // Computed values (memoized)
  cartSubtotal: number;
  cartDiscount: number;
  cartShipping: number;
  cartTax: number;
  cartTotal: number;
  cartCount: number;
  freeShippingRemaining: number;

  // Auth
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  googleAuth: (name: string, email: string, googleId: string) => Promise<void>;
  logout: () => void;
  updateProfile: (name: string, email: string) => Promise<void>;

  // Cart operations (optimistic)
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  removeFromCart: (cartItemId: number) => Promise<CartItem | null>;
  undoRemoveFromCart: (item: CartItem) => Promise<void>;
  updateQuantity: (cartItemId: number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;

  // Legacy getters (for backward compat)
  getCartTotal: () => number;
  getCartCount: () => number;

  // Checkout
  checkout: (shippingAddress?: string, paymentMethod?: string) => Promise<void>;

  // Wishlist
  addToWishlist: (productId: number) => Promise<void>;
  removeFromWishlist: (wishlistItemId: number) => Promise<void>;
  isInWishlist: (productId: number) => boolean;

  // Address
  refreshAddresses: () => Promise<void>;
  refreshProfile: () => Promise<void>;

  // Refresh
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  refreshOrders: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<{ id: number; name: string; email: string } | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponDiscount | null>(null);

  // Debounce refs for quantity updates
  const quantityTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

  // ── Auth lifecycle ──

  useEffect(() => {
    loadAuthState();
  }, []);

  useEffect(() => {
    if (isAuthenticated && token) {
      refreshCart();
      refreshWishlist();
      refreshOrders();
      refreshAddresses();
      refreshProfile();
    }
  }, [isAuthenticated, token]);

  const loadAuthState = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error loading auth state:', error);
    }
  };

  const saveAuthState = async (newToken: string, newUser: any) => {
    await AsyncStorage.setItem('token', newToken);
    await AsyncStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setIsAuthenticated(true);
  };

  const clearAuthState = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setCart([]);
    setOrders([]);
    setWishlist([]);
    setAddresses([]);
    setAppliedCoupon(null);
  };

  // ── Auth actions ──

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await authAPI.login(email, password);
      await saveAuthState(response.token, response.user);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const response = await authAPI.register(name, email, password);
      await saveAuthState(response.token, response.user);
    } finally {
      setLoading(false);
    }
  };

  const googleAuth = async (name: string, email: string, googleId: string) => {
    setLoading(true);
    try {
      const response = await authAPI.googleAuth(name, email, googleId);
      await saveAuthState(response.token, response.user);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (name: string, email: string) => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      // profileAPI handles the API call
      const response = await profileAPI.update({ name, email });
      // Handle both { user: {...} } and direct user object responses
      const updatedUser = response.user || response;
      if (!updatedUser || !updatedUser.id) {
        throw new Error('Invalid response from server');
      }
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error: any) {
      console.error('Error updating profile:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearAuthState();
  };

  // ── Data refresh ──

  const refreshCart = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await cartAPI.get();
      const formattedCart: CartItem[] = data.map((item: any) => ({
        id: item.id,
        product_id: item.product_id,
        name: item.name,
        price: parseFloat(item.price),
        image: item.image,
        category: item.category,
        quantity: item.quantity,
      }));
      setCart(formattedCart);
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  const refreshWishlist = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await wishlistAPI.get();
      const formattedWishlist: WishlistItem[] = data.map((item: any) => ({
        id: item.id,
        product_id: item.product_id,
        name: item.name,
        price: parseFloat(item.price),
        image: item.image,
        category: item.category,
      }));
      setWishlist(formattedWishlist);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    }
  };

  const refreshOrders = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await orderAPI.get();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const refreshAddresses = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await addressAPI.get();
      setAddresses(data);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  const refreshProfile = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await profileAPI.get();
      if (data?.id) {
        setUser(data);
        await AsyncStorage.setItem('user', JSON.stringify(data));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  // ── Cart operations (optimistic) ──

  const addToCart = async (productId: number, quantity: number = 1) => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      await cartAPI.add(productId, quantity);
      await refreshCart();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Optimistic remove: instantly removes item from local state,
   * returns the removed item so caller can implement "undo".
   */
  const removeFromCart = useCallback(async (cartItemId: number): Promise<CartItem | null> => {
    if (!isAuthenticated) return null;

    // Find and snapshot the item for undo
    const removedItem = cart.find(item => item.id === cartItemId) || null;

    // Optimistic: remove from UI immediately
    setCart(prev => prev.filter(item => item.id !== cartItemId));

    try {
      await cartAPI.remove(cartItemId);
    } catch (error) {
      // Rollback on failure
      if (removedItem) {
        setCart(prev => [...prev, removedItem]);
      }
      console.error('Error removing cart item:', error);
    }

    return removedItem;
  }, [isAuthenticated, cart]);

  /**
   * Undo a removal by re-adding the item via API then refreshing.
   */
  const undoRemoveFromCart = useCallback(async (item: CartItem) => {
    if (!isAuthenticated) return;
    try {
      await cartAPI.add(item.product_id, item.quantity);
      await refreshCart();
    } catch (error) {
      console.error('Error undoing cart remove:', error);
    }
  }, [isAuthenticated]);

  /**
   * Optimistic + debounced quantity update.
   * UI updates instantly; API call is debounced by 500ms per item.
   */
  const updateQuantity = useCallback(async (cartItemId: number, quantity: number) => {
    if (!isAuthenticated) return;

    if (quantity <= 0) {
      await removeFromCart(cartItemId);
      return;
    }

    if (quantity > MAX_ITEM_QUANTITY) return;

    // Optimistic: update UI immediately
    setCart(prev =>
      prev.map(item =>
        item.id === cartItemId ? { ...item, quantity } : item
      )
    );

    // Clear any pending timer for this item
    if (quantityTimers.current[cartItemId]) {
      clearTimeout(quantityTimers.current[cartItemId]);
    }

    // Debounce the API call
    quantityTimers.current[cartItemId] = setTimeout(async () => {
      try {
        await cartAPI.update(cartItemId, quantity);
      } catch (error) {
        // Rollback: re-fetch from server
        console.error('Error updating quantity:', error);
        await refreshCart();
      }
      delete quantityTimers.current[cartItemId];
    }, 500);
  }, [isAuthenticated, removeFromCart]);

  const clearCart = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      await cartAPI.clear();
      setCart([]);
    } finally {
      setLoading(false);
    }
  };

  // ── Coupon system ──

  const applyCoupon = useCallback((code: string): { success: boolean; message: string } => {
    const upperCode = code.trim().toUpperCase();
    const couponDef = AVAILABLE_COUPONS[upperCode];
    if (!couponDef) {
      return { success: false, message: 'Invalid coupon code' };
    }
    if (appliedCoupon?.code === upperCode) {
      return { success: false, message: 'Coupon already applied' };
    }
    setAppliedCoupon({ code: upperCode, ...couponDef });
    return { success: true, message: `Coupon applied! ${couponDef.label}` };
  }, [appliedCoupon]);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  // ── Computed values (memoized) ──

  const cartSubtotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cart]);

  const cartDiscount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === 'percent') {
      return Math.round(cartSubtotal * (appliedCoupon.value / 100));
    }
    return Math.min(appliedCoupon.value, cartSubtotal);
  }, [cartSubtotal, appliedCoupon]);

  const cartShipping = useMemo(() => {
    if (cart.length === 0) return 0;
    return cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  }, [cart.length, cartSubtotal]);

  const freeShippingRemaining = useMemo(() => {
    if (cartSubtotal >= FREE_SHIPPING_THRESHOLD) return 0;
    return FREE_SHIPPING_THRESHOLD - cartSubtotal;
  }, [cartSubtotal]);

  const cartTax = useMemo(() => {
    return Math.round((cartSubtotal - cartDiscount) * GST_RATE);
  }, [cartSubtotal, cartDiscount]);

  const cartTotal = useMemo(() => {
    return cartSubtotal - cartDiscount + cartShipping + cartTax;
  }, [cartSubtotal, cartDiscount, cartShipping, cartTax]);

  const cartCount = useMemo(() => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  }, [cart]);

  // Legacy getters
  const getCartTotal = () => cartSubtotal;
  const getCartCount = () => cartCount;

  // ── Checkout ──

  const checkout = async (shippingAddress?: string, paymentMethod?: string) => {
    if (!isAuthenticated || cart.length === 0) return;
    setLoading(true);
    try {
      const items = cart.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
      }));

      await orderAPI.create({
        items,
        total: cartTotal,
        shipping_address: shippingAddress,
        payment_method: paymentMethod,
      });

      try {
        await cartAPI.clear();
      } catch {
        // Cart may already be empty on server
      }
      setCart([]);
      setAppliedCoupon(null);
      await refreshOrders();
    } finally {
      setLoading(false);
    }
  };

  // ── Wishlist ──

  const addToWishlist = async (productId: number) => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      await wishlistAPI.add(productId);
      await refreshWishlist();
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (wishlistItemId: number) => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      await wishlistAPI.remove(wishlistItemId);
      await refreshWishlist();
    } finally {
      setLoading(false);
    }
  };

  const isInWishlist = (productId: number) => {
    return wishlist.some((item) => item.product_id === productId);
  };

  // ── Provider value ──

  return (
    <CartContext.Provider
      value={{
        cart,
        orders,
        wishlist,
        addresses,
        isAuthenticated,
        user,
        token,
        loading,

        appliedCoupon,
        applyCoupon,
        removeCoupon,

        cartSubtotal,
        cartDiscount,
        cartShipping,
        cartTax,
        cartTotal,
        cartCount,
        freeShippingRemaining,

        login,
        register,
        googleAuth,
        logout,
        updateProfile,

        addToCart,
        removeFromCart,
        undoRemoveFromCart,
        updateQuantity,
        clearCart,

        getCartTotal,
        getCartCount,

        checkout,

        addToWishlist,
        removeFromWishlist,
        isInWishlist,

        refreshAddresses,
        refreshProfile,
        refreshCart,
        refreshWishlist,
        refreshOrders,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
