import axios from "axios";
import { serverApi } from "../../lib/config";
import { Coupon, CouponInput, CouponUpdateInput } from "../../lib/types/coupon";
import { Product, ProductInquiry } from "../../lib/types/product";

type CouponResponse = Coupon | { coupon: Coupon };
type CouponListResponse = Coupon[] | { coupons: Coupon[] };
type ProductListResponse = Product[] | { products: Product[] };

const unwrapCoupon = (data: CouponResponse): Coupon =>
    "coupon" in data ? data.coupon : data;

class CouponService {
    private readonly path = serverApi;

    public async getPublicCoupons(): Promise<Coupon[]> {
        try {
            const result = await axios.get<CouponListResponse>(`${this.path}/coupon/all`);
            return Array.isArray(result.data) ? result.data : result.data.coupons;
        } catch (error) {
            console.error("Could not load public coupons:", error);
            throw error;
        }
    }

    public async getPublicCoupon(couponId: string): Promise<Coupon> {
        try {
            const result = await axios.get<CouponResponse>(
                `${this.path}/coupon/${encodeURIComponent(couponId)}`
            );
            return unwrapCoupon(result.data);
        } catch (error) {
            console.error("Could not load public coupon:", error);
            throw error;
        }
    }

    public async getCouponProducts(couponId: string, input: ProductInquiry): Promise<Product[]> {
        try {
            const query = new URLSearchParams({
                page: String(input.page),
                limit: String(input.limit),
                order: input.order,
            });
            if (input.search) query.set("search", input.search);

            const result = await axios.get<ProductListResponse>(
                `${this.path}/coupon/${encodeURIComponent(couponId)}/products?${query.toString()}`
            );
            return Array.isArray(result.data) ? result.data : result.data.products;
        } catch (error) {
            console.error("Could not load coupon products:", error);
            throw error;
        }
    }

    public async getStoreCoupons(): Promise<Coupon[]> {
        try {
            const result = await axios.get<CouponListResponse>(
                `${this.path}/storeCoupon/all`,
                { withCredentials: true }
            );
            return Array.isArray(result.data) ? result.data : result.data.coupons;
        } catch (error) {
            console.error("Could not load store coupons:", error);
            throw error;
        }
    }

    public async createStoreCoupon(input: CouponInput): Promise<Coupon> {
        try {
            const formData = this.createFormData(input);
            const result = await axios.post<CouponResponse>(
                `${this.path}/storeCoupon/create`,
                formData,
                {
                    withCredentials: true,
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );
            return unwrapCoupon(result.data);
        } catch (error) {
            console.error("Could not create store coupon:", error);
            throw error;
        }
    }

    public async updateStoreCoupon(
        couponId: string,
        input: CouponUpdateInput
    ): Promise<Coupon> {
        try {
            const formData = this.createFormData(input);
            if (input.couponStatus) formData.append("couponStatus", input.couponStatus);

            const result = await axios.post<CouponResponse>(
                `${this.path}/storeCoupon/edit/${encodeURIComponent(couponId)}`,
                formData,
                {
                    withCredentials: true,
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );
            return unwrapCoupon(result.data);
        } catch (error) {
            console.error("Could not update store coupon:", error);
            throw error;
        }
    }

    private createFormData(input: CouponInput | CouponUpdateInput): FormData {
        const formData = new FormData();
        if (input.couponName !== undefined) formData.append("couponName", input.couponName);
        if (input.couponDesc !== undefined) formData.append("couponDesc", input.couponDesc);
        if (input.couponCode !== undefined) formData.append("couponCode", input.couponCode);
        if (input.discountType !== undefined) formData.append("discountType", input.discountType);
        if (input.discountValue !== undefined) formData.append("discountValue", String(input.discountValue));
        if (input.minimumOrderAmount !== undefined) {
            formData.append("minimumOrderAmount", String(input.minimumOrderAmount));
        }
        if (input.startDate !== undefined) formData.append("startDate", input.startDate);
        if (input.expiryDate !== undefined) formData.append("expiryDate", input.expiryDate);
        if (input.usageLimit !== undefined) formData.append("usageLimit", String(input.usageLimit));
        input.couponImage?.forEach((image) => formData.append("couponImage", image));
        return formData;
    }
}

export default CouponService;
