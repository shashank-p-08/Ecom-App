import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { orderAPI } from '../../services/api';
import type { Order } from '../types';
import { logout } from './authSlice';
import { checkout } from './cartSlice';

interface OrdersState {
  items: Order[];
  loading: boolean;
}

const initialState: OrdersState = {
  items: [],
  loading: false,
};

export const fetchOrders = createAsyncThunk('orders/fetch', async () => {
  const data = await orderAPI.get();
  return data as Order[];
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(fetchOrders.rejected, (state) => { state.loading = false; })
      // Refresh orders after a successful checkout
      .addCase(checkout.fulfilled, (state) => {
        state.loading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export default ordersSlice.reducer;
