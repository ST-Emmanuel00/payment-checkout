import { createAsyncThunk } from '@reduxjs/toolkit';
import { productService } from '../../services/api.service';
import type { Product } from '../../types';

export const fetchProducts = createAsyncThunk<Product[], void, { rejectValue: string }>(
  'product/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await productService.getAll();
      const data = res.data;
      // Handle both { data: [...] } and direct array responses
      return Array.isArray(data) ? data : (data.data ?? []);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Error al cargar productos';
      return rejectWithValue(message);
    }
  },
);

export const fetchProductById = createAsyncThunk<Product, string, { rejectValue: string }>(
  'product/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await productService.getById(id);
      const data = res.data;
      return data.data ?? data;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Error al cargar producto';
      return rejectWithValue(message);
    }
  },
);
