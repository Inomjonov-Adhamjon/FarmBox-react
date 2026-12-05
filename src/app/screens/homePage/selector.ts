import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

// Input Selector: homePage state'ini oladi
const selectHomePage = (state: AppRootState) => state.homePage;
export const retrievePopularProducts = createSelector(
    selectHomePage,  // Input Selector
    (HomePage) => HomePage.popularProducts // Result Function
);


export const retrieveNewProducts = createSelector(
    selectHomePage,
    (HomePage) => HomePage.newProducts
);


export const retrieveTopStores = createSelector(
    selectHomePage,
    (HomePage) => HomePage.topStores
);