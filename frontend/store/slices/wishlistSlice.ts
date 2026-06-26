import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { wishlistAPI } from '../../services/api';
import type { WishlistItem } from '../types';
import { logout } from './authSlice';

interface WishlistState {
  items: WishlistItem[];
  loading: boolean;
}

const initialState: WishlistState = {
  items: [],
  loading: false,
};

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async () => {
  const data = await wishlistAPI.get();
  return (data as any[]).map((item) => ({
    id: item.id,
    product_id: item.product_id,
    name: item.name,
    price: parseFloat(item.price),
    image: item.image,
    category: item.category,
  })) as WishlistItem[];
});

export const addToWishlist = createAsyncThunk('wishlist/add', async (productId: number) => {
  await wishlistAPI.add(productId);
  const data = await wishlistAPI.get();
  return (data as any[]).map((item) => ({
    id: item.id,
    product_id: item.product_id,
    name: item.name,
    price: parseFloat(item.price),
    image: item.image,
    category: item.category,
  })) as WishlistItem[];
});

export const removeFromWishlist = createAsyncThunk(
  'wishlist/remove',
  async (wishlistItemId: number) => {
    await wishlistAPI.remove(wishlistItemId);
    return wishlistItemId;
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addToWishlist.pending, (state) => { state.loading = true; })
      .addCase(addToWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(addToWishlist.rejected, (state) => { state.loading = false; })
      .addCase(removeFromWishlist.pending, (state) => { state.loading = true; })
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
        state.loading = false;
      })
      .addCase(removeFromWishlist.rejected, (state) => { state.loading = false; })
      .addCase(logout.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export default wishlistSlice.reducer;
