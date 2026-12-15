import { RootState } from "../../store";

export const selectStoreProducts = (state: RootState, storeId?: string) =>
    storeId ? state.storeDashboard.productsByStoreId[storeId] ?? [] : [];

export const selectStoreProductsLoaded = (state: RootState, storeId?: string) =>
    Boolean(storeId && state.storeDashboard.productsLoadedByStoreId[storeId]);

export const selectStoreOrders = (state: RootState, storeId?: string) =>
    storeId ? state.storeDashboard.ordersByStoreId[storeId] ?? [] : [];

export const selectStoreOrdersLoaded = (state: RootState, storeId?: string) =>
    Boolean(storeId && state.storeDashboard.ordersLoadedByStoreId[storeId]);

export const selectStoreCoupons = (state: RootState, storeId?: string) =>
    storeId ? state.storeDashboard.couponsByStoreId[storeId] ?? [] : [];

export const selectStoreCouponsLoaded = (state: RootState, storeId?: string) =>
    Boolean(storeId && state.storeDashboard.couponsLoadedByStoreId[storeId]);
