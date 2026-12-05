import { ProductUnit } from "../enums/product.enum";

export interface CartItem {
    _id: string;
    quantity: number;
    name: string;
    price: number;
    image: string;
    productUnit?: ProductUnit;
}