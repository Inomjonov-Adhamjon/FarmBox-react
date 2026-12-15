import axios from "axios"
import { serverApi } from "../../lib/config"
import { CreateStoreProductInput, Product, ProductInquiry, UpdateStoreProductInput } from "../../lib/types/product";


class ProductService {
    private readonly path: string

    constructor() {
        this.path = serverApi;
    }

    public async getProducts(input: ProductInquiry): Promise<Product[]> {
        try {
            let url =
                `${this.path}/product/all?order=${input.order}&page=${input.page}&limit=${input.limit}`;

            if (input.productType)
                url += `&productType=${input.productType}`;
            if (input.storeId)
                url += `&storeId=${encodeURIComponent(input.storeId)}`;
            if (input.search)
                url += `&search=${encodeURIComponent(input.search)}`;

            const result = await axios.get(url);
            console.log("getproducts", result)

            return result.data;

        } catch (err) {
            console.log("error, getProduct:", err)
            throw err;
        }
    }

    public async getStoreProducts(): Promise<Product[]> {
        try {
            const result = await axios.get(`${this.path}/storeProduct/all`, {
                withCredentials: true,
            });
            return result.data;
        } catch (err) {
            console.log("error, getStoreProducts:", err);
            throw err;
        }
    }

    public async createStoreProduct(input: CreateStoreProductInput): Promise<Product> {
        try {
            const formData = new FormData();
            formData.append("productType", input.productType);
            formData.append("productName", input.productName);
            formData.append("productPrice", String(input.productPrice));
            formData.append("productLeftCount", String(input.productLeftCount));
            formData.append("productUnit", input.productUnit);
            formData.append("productStatus", input.productStatus);
            if (input.couponId) formData.append("couponId", input.couponId);
            if (input.productDesc) formData.append("productDesc", input.productDesc);
            input.productImages.forEach((image) => formData.append("productImages", image));

            const result = await axios.post<{ product: Product }>(
                `${this.path}/storeProduct/create`,
                formData,
                {
                    withCredentials: true,
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );
            return result.data.product;
        } catch (err) {
            console.log("error, createStoreProduct:", err);
            throw err;
        }
    }

    public async updateStoreProduct(productId: string, input: UpdateStoreProductInput): Promise<Product> {
        try {
            const payload = {
                ...input,
                ...(input.couponId !== undefined
                    ? { couponId: input.couponId || null }
                    : {}),
            };
            const result = await axios.post<{ product: Product }>(
                `${this.path}/storeProduct/update/${encodeURIComponent(productId)}`,
                payload,
                { withCredentials: true }
            );
            return result.data.product;
        } catch (err) {
            console.log("error, updateStoreProduct:", err);
            throw err;
        }
    }


    public async getProduct(productId: string): Promise<Product> {
        try {
            const url = `${this.path}/product/${productId}`;

            const result = await axios.get(url, { withCredentials: true });

            return result.data

        } catch (err) {
            console.log("error, getProduct:", err)
            throw err;
        }
    }


}

export default ProductService;
