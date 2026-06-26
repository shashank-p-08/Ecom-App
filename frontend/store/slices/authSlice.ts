import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, profileAPI } from '../../services/api';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
};

export const loadAuthState = createAsyncThunk('auth/loadAuthState', async () => {
  const token = await AsyncStorage.getItem('token');
  const userStr = await AsyncStorage.getItem('user');
  if (token && userStr) {
    return { token, user: JSON.parse(userStr) as User };
  }
  return null;
});

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }) => {
    const response = await authAPI.login(email, password);
    await AsyncStorage.setItem('token', response.token);
    await AsyncStorage.setItem('user', JSON.stringify(response.user));
    return { token: response.token as string, user: response.user as User };
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async ({ name, email, password }: { name: string; email: string; password: string }) => {
    const response = await authAPI.register(name, email, password);
    await AsyncStorage.setItem('token', response.token);
    await AsyncStorage.setItem('user', JSON.stringify(response.user));
    return { token: response.token as string, user: response.user as User };
  }
);

export const googleAuth = createAsyncThunk(
  'auth/googleAuth',
  async ({ name, email, googleId }: { name: string; email: string; googleId: string }) => {
    const response = await authAPI.googleAuth(name, email, googleId);
    await AsyncStorage.setItem('token', response.token);
    await AsyncStorage.setItem('user', JSON.stringify(response.user));
    return { token: response.token as string, user: response.user as User };
  }
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await AsyncStorage.removeItem('token');
  await AsyncStorage.removeItem('user');
});

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async ({ name, email }: { name: string; email: string }) => {
    const response = await profileAPI.update({ name, email });
    const updatedUser: User = response.user || response;
    if (!updatedUser?.id) throw new Error('Invalid response from server');
    await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    return updatedUser;
  }
);

export const refreshProfile = createAsyncThunk('auth/refreshProfile', async () => {
  const data = await profileAPI.get();
  if (data?.id) {
    await AsyncStorage.setItem('user', JSON.stringify(data));
    return data as User;
  }
  return null;
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadAuthState.fulfilled, (state, action) => {
        if (action.payload) {
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.isAuthenticated = true;
        }
      })
      .addCase(login.pending, (state) => { state.loading = true; })
      .addCase(login.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(login.rejected, (state) => { state.loading = false; })
      .addCase(register.pending, (state) => { state.loading = true; })
      .addCase(register.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(register.rejected, (state) => { state.loading = false; })
      .addCase(googleAuth.pending, (state) => { state.loading = true; })
      .addCase(googleAuth.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(googleAuth.rejected, (state) => { state.loading = false; })
      .addCase(logout.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(updateProfile.pending, (state) => { state.loading = true; })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(updateProfile.rejected, (state) => { state.loading = false; })
      .addCase(refreshProfile.fulfilled, (state, action) => {
        if (action.payload) state.user = action.payload;
      });
  },
});

export default authSlice.reducer;
