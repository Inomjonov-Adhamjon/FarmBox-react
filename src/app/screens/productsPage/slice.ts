import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ProductsPageState } from "../../../lib/types/screen";
import { Product } from "../../../lib/types/product";

const initialState: ProductsPageState = {
  chosenProduct: null,
  products: [],
  productsByQuery: {},
};

const productsPageSlice = createSlice({
  name: "productsPage",
  initialState,
  reducers: {
    setChosenProduct: (state, action) => {
      state.chosenProduct = action.payload;
    },
    setProducts: (state, action) => {
      state.products = action.payload;
    },
    cacheProductsForQuery: (
      state,
      action: PayloadAction<{ key: string; products: Product[] }>,
    ) => {
      state.products = action.payload.products;
      state.productsByQuery[action.payload.key] = action.payload.products;
    },
    clearProductsQueryCache: (state) => {
      state.products = [];
      state.productsByQuery = {};
      state.chosenProduct = null;
    },
  },
});

export const {
  setChosenProduct,
  setProducts,
  cacheProductsForQuery,
  clearProductsQueryCache,
} =
  productsPageSlice.actions;

const ProductsPageReducer = productsPageSlice.reducer;
export default ProductsPageReducer;
