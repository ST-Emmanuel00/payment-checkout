import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ProductState, Product } from '../../types';
import { fetchProducts, fetchProductById } from '../thunks/product.thunks';

const initialState: ProductState = {
  items: [],
  selected: null,
  loading: false,
  error: null,
};

const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    selectProduct(state, action: PayloadAction<Product>) {
      state.selected = action.payload;
    },
    updateStockLocally(
      state,
      action: PayloadAction<{ id: string; stock: number }>,
    ) {
      const item = state.items.find((p) => p.id === action.payload.id);
      if (item) item.stock = action.payload.stock;
      if (state.selected?.id === action.payload.id) {
        state.selected.stock = action.payload.stock;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        if (action.payload.length > 0 && !state.selected) {
          state.selected = action.payload[0];
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.selected = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { selectProduct, updateStockLocally } = productSlice.actions;
export default productSlice.reducer;
