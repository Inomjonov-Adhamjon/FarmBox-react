import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

// Input Selector: homePage state'ini oladi
const selectOrdersPage = (state: AppRootState) => state.ordersPage;
export const retrievePausedOrders = createSelector(
    selectOrdersPage,  // Input Selector
    (OrdersPage) => OrdersPage.pausedOrders // Result Function
);


export const retrieveProcessOrders = createSelector(
    selectOrdersPage,
    (OrdersPage) => OrdersPage.processOrders
);


export const retrieveFinishedOrders = createSelector(
    selectOrdersPage,
    (OrdersPage) => OrdersPage.finishedOrders
);