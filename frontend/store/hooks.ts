import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import { useMemo } from 'react';
import type { RootState, AppDispatch } from './index';
import {
  login as loginThunk,
  register as registerThunk,
  googleAuth as googleAuthThunk,
  logout as logoutThunk,
  updateProfile as updateProfileThunk,
  refreshProfile as refreshProfileThunk,
} from './slices/authSlice';
import {
  fetchCart,
  addToCart as addToCartThunk,
  removeFromCart as removeFromCartThunk,
  undoRemoveFromCart as undoRemoveThunk,
  updateQuantity as updateQuantityThunk,
  clearCart as clearCartThunk,
  checkout as checkoutThunk,
  applyCouponAction,
  removeCouponAction,
} from './slices/cartSlice';
import { fetchWishlist, addToWishlist as addThunk, removeFromWishlist as removeWishlistThunk } from './slices/wishlistSlice';
import { fetchOrders } from './slices/ordersSlice';
import { fetchAddresses } from './slices/addressesSlice';
import type { CartItem, CouponDiscount } from './types';

// Re-export types screens depend on
export type { Address, CartItem, CouponDiscount, Order, WishlistItem, User } from './types';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// ── Constants ──────────────────────────────────────────────────────────────────

const AVAILABLE_COUPONS: Record<string, Omit<CouponDiscount, 'code'>> = {
  SAVE10:   { type: 'percent', value: 10, label: '10% off' },
  FLAT50:   { type: 'flat',    value: 50, label: '₹50 off' },
  WELCOME20:{ type: 'percent', value: 20, label: '20% off (Welcome!)' },
};

const FREE_SHIPPING_THRESHOLD = 499;
const SHIPPING_COST = 49;
const GST_RATE = 0.18;

// ── useCart — drop-in replacement for the old context hook ────────────────────

export function useCart() {
  const dispatch = useAppDispatch();

  const { user, token, isAuthenticated, loading: authLoading } = useAppSelector((s) => s.auth);
  const { items: cart, appliedCoupon, loading: cartLoading } = useAppSelector((s) => s.cart);
  const { items: wishlist } = useAppSelector((s) => s.wishlist);
  const { items: orders } = useAppSelector((s) => s.orders);
  const { items: addresses } = useAppSelector((s) => s.addresses);

  const loading = authLoading || cartLoading;

  // ── Computed cart values ───────────────────────────────────────────────────

  const cartSubtotal = useMemo(
    () => cart.reduce((t, i) => t + i.price * i.quantity, 0),
    [cart]
  );

  const cartDiscount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === 'percent') return Math.round(cartSubtotal * (appliedCoupon.value / 100));
    return Math.min(appliedCoupon.value, cartSubtotal);
  }, [cartSubtotal, appliedCoupon]);

  const cartShipping = useMemo(
    () => (cart.length === 0 ? 0 : cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST),
    [cart.length, cartSubtotal]
  );

  const freeShippingRemaining = useMemo(
    () => (cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FREE_SHIPPING_THRESHOLD - cartSubtotal),
    [cartSubtotal]
  );

  const cartTax = useMemo(
    () => Math.round((cartSubtotal - cartDiscount) * GST_RATE),
    [cartSubtotal, cartDiscount]
  );

  const cartTotal = useMemo(
    () => cartSubtotal - cartDiscount + cartShipping + cartTax,
    [cartSubtotal, cartDiscount, cartShipping, cartTax]
  );

  const cartCount = useMemo(
    () => cart.reduce((n, i) => n + i.quantity, 0),
    [cart]
  );

  // ── Coupon (synchronous) ───────────────────────────────────────────────────

  const applyCoupon = (code: string): { success: boolean; message: string } => {
    const upperCode = code.trim().toUpperCase();
    const couponDef = AVAILABLE_COUPONS[upperCode];
    if (!couponDef) return { success: false, message: 'Invalid coupon code' };
    if (appliedCoupon?.code === upperCode) return { success: false, message: 'Coupon already applied' };
    dispatch(applyCouponAction({ code: upperCode, ...couponDef }));
    return { success: true, message: `Coupon applied! ${couponDef.label}` };
  };

  const removeCoupon = () => dispatch(removeCouponAction());

  return {
    // ── State ────────────────────────────────────────────────────────────────
    cart,
    orders,
    wishlist,
    addresses,
    isAuthenticated,
    user,
    token,
    loading,
    appliedCoupon,

    // ── Computed ─────────────────────────────────────────────────────────────
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTax,
    cartTotal,
    cartCount,
    freeShippingRemaining,

    // ── Coupon ───────────────────────────────────────────────────────────────
    applyCoupon,
    removeCoupon,

    // ── Auth ─────────────────────────────────────────────────────────────────
    login: (email: string, password: string) =>
      dispatch(loginThunk({ email, password })).unwrap(),
    register: (name: string, email: string, password: string) =>
      dispatch(registerThunk({ name, email, password })).unwrap(),
    googleAuth: (name: string, email: string, googleId: string) =>
      dispatch(googleAuthThunk({ name, email, googleId })).unwrap(),
    logout: () => dispatch(logoutThunk()),
    updateProfile: (name: string, email: string) =>
      dispatch(updateProfileThunk({ name, email })).unwrap(),

    // ── Cart ─────────────────────────────────────────────────────────────────
    addToCart: (productId: number, quantity: number = 1) =>
      dispatch(addToCartThunk({ productId, quantity })).unwrap(),
    removeFromCart: (cartItemId: number): Promise<CartItem | null> =>
      dispatch(removeFromCartThunk(cartItemId) as any),
    undoRemoveFromCart: (item: CartItem) =>
      dispatch(undoRemoveThunk(item)).unwrap(),
    updateQuantity: (cartItemId: number, quantity: number) =>
      dispatch(updateQuantityThunk({ cartItemId, quantity }) as any),
    clearCart: () => dispatch(clearCartThunk()).unwrap(),

    // Legacy getters
    getCartTotal: () => cartSubtotal,
    getCartCount: () => cartCount,

    // ── Checkout ─────────────────────────────────────────────────────────────
    checkout: (shippingAddress?: string, paymentMethod?: string) =>
      dispatch(checkoutThunk({ shippingAddress, paymentMethod })).unwrap(),

    // ── Wishlist ─────────────────────────────────────────────────────────────
    addToWishlist: (productId: number) => dispatch(addThunk(productId)).unwrap(),
    removeFromWishlist: (wishlistItemId: number) =>
      dispatch(removeWishlistThunk(wishlistItemId)).unwrap(),
    isInWishlist: (productId: number) =>
      wishlist.some((item) => item.product_id === productId),

    // ── Refresh ──────────────────────────────────────────────────────────────
    refreshCart: () => dispatch(fetchCart()).unwrap(),
    refreshWishlist: () => dispatch(fetchWishlist()).unwrap(),
    refreshOrders: () => dispatch(fetchOrders()).unwrap(),
    refreshAddresses: () => dispatch(fetchAddresses()).unwrap(),
    refreshProfile: () => dispatch(refreshProfileThunk()).unwrap(),
  };
}
