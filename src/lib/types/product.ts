import { ProductStatus, ProductType, ProductUnit } from "../enums/product.enum";

export interface Product {
    _id: string;
    productStatus: ProductStatus;
    productType: ProductType;
    productName: string;
    productPrice: number;
    productLeftCount: number;
    productUnit: ProductUnit;
    productDesc?: string;
    productImages: string[];
    productViews: number;
    storeId?: string;
    createdAt: Date;
    updatedAt: Date;

}

export interface ProductInquiry {
    order: "createdAt" | "productPrice" | "productViews";
    page: number;
    limit: number;
    storeId?: string;
    productType?: ProductType;
    search?: string
}

export interface CreateStoreProductInput {
    productType: ProductType;
    productName: string;
    productPrice: number;
    productLeftCount: number;
    productUnit: ProductUnit;
    productDesc?: string;
    productStatus: ProductStatus;
    productImages: File[];
}

export interface UpdateStoreProductInput {
    productName: string;
    productPrice: number;
    productLeftCount: number;
    productDesc: string;
    productStatus: ProductStatus;
}