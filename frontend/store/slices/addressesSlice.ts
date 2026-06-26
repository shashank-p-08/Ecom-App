import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { addressAPI } from '../../services/api';
import type { Address } from '../types';
import { logout } from './authSlice';

interface AddressesState {
  items: Address[];
  loading: boolean;
}

const initialState: AddressesState = {
  items: [],
  loading: false,
};

export const fetchAddresses = createAsyncThunk('addresses/fetch', async () => {
  const data = await addressAPI.get();
  return data as Address[];
});

const addressesSlice = createSlice({
  name: 'addresses',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAddresses.pending, (state) => { state.loading = true; })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(fetchAddresses.rejected, (state) => { state.loading = false; })
      .addCase(logout.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export default addressesSlice.reducer;
