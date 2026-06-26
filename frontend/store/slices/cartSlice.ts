import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { cartAPI, orderAPI } from '../../services/api';
import type { CartItem, CouponDiscount } from '../types';
import type { RootState, AppDispatch } from '../index';
import { logout } from './authSlice';

const FREE_SHIPPING_THRESHOLD = 499;
const SHIPPING_COST = 49;
const GST_RATE = 0.18;
const MAX_ITEM_QUANTITY = 10;

// Module-level debounce timers (not stored in Redux state)
const quantityTimers: Record<number, ReturnType<typeof setTimeout>> = {};

interface CartState {
  items: CartItem[];
  appliedCoupon: CouponDiscount | null;
  loading: boolean;
}

const initialState: CartState = {
  items: [],
  appliedCoupon: null,
  loading: false,
};

// ── Thunks ────────────────────────────────────────────────────────────────────

export const fetchCart = createAsyncThunk('cart/fetchCart', async () => {
  const data = await cartAPI.get();
  return (data as any[]).map((item) => ({
    id: item.id,
    product_id: item.product_id,
    name: item.name,
    price: parseFloat(item.price),
    image: item.image,
    category: item.category,
    quantity: item.quantity,
  })) as CartItem[];
});

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity = 1 }: { productId: number; quantity?: number }, { dispatch }) => {
    await cartAPI.add(productId, quantity);
    const data = await cartAPI.get();
    return (data as any[]).map((item) => ({
      id: item.id,
      product_id: item.product_id,
      name: item.name,
      price: parseFloat(item.price),
      image: item.image,
      category: item.category,
      quantity: item.quantity,
    })) as CartItem[];
  }
);

export const undoRemoveFromCart = createAsyncThunk(
  'cart/undoRemove',
  async (item: CartItem) => {
    await cartAPI.add(item.product_id, item.quantity);
    const data = await cartAPI.get();
    return (data as any[]).map((i) => ({
      id: i.id,
      product_id: i.product_id,
      name: i.name,
      price: parseFloat(i.price),
      image: i.image,
      category: i.category,
      quantity: i.quantity,
    })) as CartItem[];
  }
);

export const clearCart = createAsyncThunk('cart/clearCart', async () => {
  await cartAPI.clear();
});

export const checkout = createAsyncThunk(
  'cart/checkout',
  async (
    { shippingAddress, paymentMethod }: { shippingAddress?: string; paymentMethod?: string },
    { getState, dispatch }
  ) => {
    const state = getState() as RootState;
    const { items, appliedCoupon } = state.cart;

    const subtotal = items.reduce((t, i) => t + i.price * i.quantity, 0);
    const discount = !appliedCoupon
      ? 0
      : appliedCoupon.type === 'percent'
      ? Math.round(subtotal * (appliedCoupon.value / 100))
      : Math.min(appliedCoupon.value, subtotal);
    const shipping = items.length === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    const tax = Math.round((subtotal - discount) * GST_RATE);
    const total = subtotal - discount + shipping + tax;

    await orderAPI.create({
      items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity, price: i.price })),
      total,
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
    });

    try { await cartAPI.clear(); } catch {}
  }
);

// Optimistic remove — returns the removed item for undo support
export const removeFromCart =
  (cartItemId: number) =>
  async (dispatch: AppDispatch, getState: () => RootState): Promise<CartItem | null> => {
    const state = getState();
    const removedItem = state.cart.items.find((item) => item.id === cartItemId) || null;

    dispatch(cartSlice.actions.removeItemLocally(cartItemId));

    try {
      await cartAPI.remove(cartItemId);
    } catch (error) {
      if (removedItem) dispatch(cartSlice.actions.restoreItem(removedItem));
      console.error('Error removing cart item:', error);
    }

    return removedItem;
  };

// Optimistic + debounced quantity update
export const updateQuantity =
  ({ cartItemId, quantity }: { cartItemId: number; quantity: number }) =>
  async (dispatch: AppDispatch, getState: () => RootState): Promise<void> => {
    if (quantity <= 0) {
      dispatch(removeFromCart(cartItemId) as any);
      return;
    }
    if (quantity > MAX_ITEM_QUANTITY) return;

    dispatch(cartSlice.actions.setItemQuantity({ cartItemId, quantity }));

    if (quantityTimers[cartItemId]) clearTimeout(quantityTimers[cartItemId]);

    quantityTimers[cartItemId] = setTimeout(async () => {
      try {
        await cartAPI.update(cartItemId, quantity);
      } catch (error) {
        console.error('Error updating quantity:', error);
        // Rollback: re-fetch from server
        dispatch(fetchCart() as any);
      }
      delete quantityTimers[cartItemId];
    }, 500);
  };

// ── Slice ─────────────────────────────────────────────────────────────────────

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    removeItemLocally(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    restoreItem(state, action: PayloadAction<CartItem>) {
      state.items = [...state.items, action.payload];
    },
    setItemQuantity(state, action: PayloadAction<{ cartItemId: number; quantity: number }>) {
      const item = state.items.find((i) => i.id === action.payload.cartItemId);
      if (item) item.quantity = action.payload.quantity;
    },
    applyCoupon(state, action: PayloadAction<CouponDiscount>) {
      state.appliedCoupon = action.payload;
    },
    removeCoupon(state) {
      state.appliedCoupon = null;
    },
    clearCartState(state) {
      state.items = [];
      state.appliedCoupon = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addToCart.pending, (state) => { state.loading = true; })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(addToCart.rejected, (state) => { state.loading = false; })
      .addCase(undoRemoveFromCart.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(clearCart.pending, (state) => { state.loading = true; })
      .addCase(clearCart.fulfilled, (state) => {
        state.items = [];
        state.loading = false;
      })
      .addCase(clearCart.rejected, (state) => { state.loading = false; })
      .addCase(checkout.pending, (state) => { state.loading = true; })
      .addCase(checkout.fulfilled, (state) => {
        state.items = [];
        state.appliedCoupon = null;
        state.loading = false;
      })
      .addCase(checkout.rejected, (state) => { state.loading = false; })
      .addCase(logout.fulfilled, (state) => {
        state.items = [];
        state.appliedCoupon = null;
      });
  },
});

export const {
  applyCoupon: applyCouponAction,
  removeCoupon: removeCouponAction,
} = cartSlice.actions;

export default cartSlice.reducer;
