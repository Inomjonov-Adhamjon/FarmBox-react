import { createSelector } from "reselect";
import { RootState } from "../../store";

export const selectStores = (state: RootState) => state.storesPage.stores;
export const selectStoresLoaded = (state: RootState) => state.storesPage.loaded;

export const selectRankedStores = createSelector(
    [selectStores],
    (stores) => [...stores].sort((a, b) => (b.storePoints ?? 0) - (a.storePoints ?? 0))
);
