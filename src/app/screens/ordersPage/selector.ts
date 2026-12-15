import { createSelector } from "reselect";
import { RootState } from "../../store";

// Input Selector: homePage state'ini oladi
const selectOrdersPage = (state: RootState) => state.ordersPage;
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
