import { ProductUnit } from "../enums/product.enum";
import { ProductCouponSummary } from "./product";

export interface CartItem {
    _id: string;
    quantity: number;
    name: string;
    price: number;
    image: string;
    productUnit?: ProductUnit;
    storeId?: string;
    couponCode?: string;
    couponDetails?: ProductCouponSummary;
}
