import { CouponDiscountType, CouponStatus } from "../enums/coupon.enum";

export interface Coupon {
    _id: string;
    storeId: string;
    couponName: string;
    couponDesc?: string;
    couponCode: string;
    couponImage: string[];
    discountType: CouponDiscountType;
    discountValue: number;
    minimumOrderAmount: number;
    startDate: string;
    expiryDate: string;
    usageLimit: number;
    usageCount?: number;
    couponStatus: CouponStatus;
    createdAt: string;
    updatedAt: string;
}

export interface CouponInput {
    couponName: string;
    couponDesc?: string;
    couponCode: string;
    discountType: CouponDiscountType;
    discountValue: number;
    minimumOrderAmount: number;
    startDate: string;
    expiryDate: string;
    usageLimit: number;
    couponImage?: File[];
}

export type CouponUpdateInput = Partial<CouponInput> & {
    couponStatus?: CouponStatus;
};
