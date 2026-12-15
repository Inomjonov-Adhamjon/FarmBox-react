import { createSelector } from "reselect";
import { RootState } from "../../store";

const selectProductsPage = (state: RootState) => state.productsPage;

export const retrieveChosenProduct = createSelector(
  selectProductsPage,
  (ProductsPage) => ProductsPage.chosenProduct,
);

export const retrieveProducts = createSelector(
  selectProductsPage,
  (ProductsPage) => ProductsPage.products,
);
