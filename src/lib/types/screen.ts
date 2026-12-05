/** React App State **/

import { Store } from "./member";
import { Order } from "./order";
import { Product } from "./product";

export interface AppRootState {
    homePage: HomePageState;
    productsPage: ProductsPageState;
    ordersPage: OrdersPageState;
};

/** HomePageState **/
export interface HomePageState {
    popularProducts: Product[];
    newProducts: Product[];
    topStores: Store[];
};

/** Products Page **/
export interface ProductsPageState {
    chosenProduct: Product | null;
    products: Product[];
    productsByQuery: Record<string, Product[]>;
}

/** Orders Page  **/

export interface OrdersPageState {
    pausedOrders: Order[];
    processOrders: Order[];
    finishedOrders: Order[];
}
