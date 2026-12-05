import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { StoreOrder } from "../../../lib/types/order";
import { Product } from "../../../lib/types/product";

interface StoreDashboardState {
    productsByStoreId: Record<string, Product[]>;
    productsLoadedByStoreId: Record<string, boolean>;
    ordersByStoreId: Record<string, StoreOrder[]>;
    ordersLoadedByStoreId: Record<string, boolean>;
}

const initialState: StoreDashboardState = {
    productsByStoreId: {},
    productsLoadedByStoreId: {},
    ordersByStoreId: {},
    ordersLoadedByStoreId: {},
};

const storeDashboardSlice = createSlice({
    name: "storeDashboard",
    initialState,
    reducers: {
        setStoreProducts: (
            state,
            action: PayloadAction<{ storeId: string; products: Product[] }>
        ) => {
            const { storeId, products } = action.payload;
            state.productsByStoreId[storeId] = products;
            state.productsLoadedByStoreId[storeId] = true;
        },
        addStoreProduct: (
            state,
            action: PayloadAction<{ storeId: string; product: Product }>
        ) => {
            const { storeId, product } = action.payload;
            state.productsByStoreId[storeId] = [
                product,
                ...(state.productsByStoreId[storeId] ?? []),
            ];
            state.productsLoadedByStoreId[storeId] = true;
        },
        updateStoreProduct: (
            state,
            action: PayloadAction<{ storeId: string; product: Product }>
        ) => {
            const { storeId, product } = action.payload;
            state.productsByStoreId[storeId] = (state.productsByStoreId[storeId] ?? []).map(
                (currentProduct) => currentProduct._id === product._id ? product : currentProduct
            );
        },
        setStoreOrders: (
            state,
            action: PayloadAction<{ storeId: string; orders: StoreOrder[] }>
        ) => {
            const { storeId, orders } = action.payload;
            state.ordersByStoreId[storeId] = orders;
            state.ordersLoadedByStoreId[storeId] = true;
        },
        updateStoreOrderStatus: (
            state,
            action: PayloadAction<{
                storeId: string;
                orderId: string;
                storeOrderStatus: StoreOrder["storeOrderStatus"];
            }>
        ) => {
            const { storeId, orderId, storeOrderStatus } = action.payload;
            const order = (state.ordersByStoreId[storeId] ?? []).find(
                (currentOrder) => currentOrder._id === orderId
            );
            if (order) order.storeOrderStatus = storeOrderStatus;
        },
    },
});

export const {
    addStoreProduct,
    setStoreOrders,
    setStoreProducts,
    updateStoreOrderStatus,
    updateStoreProduct,
} = storeDashboardSlice.actions;

export default storeDashboardSlice.reducer;
