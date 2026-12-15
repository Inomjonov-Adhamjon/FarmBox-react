import { CouponDiscountType } from "../enums/coupon.enum";
import { ProductCouponSummary } from "../types/product";

export const getProductCoupon = (
    value: string | ProductCouponSummary | null | undefined,
): ProductCouponSummary | null => {
    if (typeof value !== "object" || value === null || !value.discountType || value.discountValue === undefined) {
        return null;
    }
    return value;
};

export const getProductCouponLabel = (coupon: ProductCouponSummary): string => {
    if (coupon.discountType === CouponDiscountType.FREE_SHIPPING) return "Free shipping";
    if (coupon.discountType === CouponDiscountType.PERCENTAGE) return `${coupon.discountValue}% off`;
    return `$${coupon.discountValue.toFixed(2)} off`;
};

export const getProductCouponId = (value: string | ProductCouponSummary | null | undefined): string | null => {
    if (typeof value === "string") return value || null;
    return value?._id ?? value?.couponId ?? null;
};

export const getCouponAppliedPrice = (price: number, coupon: ProductCouponSummary): number | null => {
    if (coupon.discountType === CouponDiscountType.PERCENTAGE) {
        return Math.max(0, price * (1 - coupon.discountValue / 100));
    }
    return null;
};

export const getProductCouponBadge = (coupon: ProductCouponSummary): string => {
    if (coupon.discountType === CouponDiscountType.FREE_SHIPPING) return "Free delivery";
    if (coupon.discountType === CouponDiscountType.PERCENTAGE) return `+${coupon.discountValue}% Coupon`;
    return `$${coupon.discountValue} Coupon`;
};

export const getProductCouponTerms = (coupon: ProductCouponSummary): string | null => {
    if (coupon.minimumOrderAmount === undefined) return null;
    if (coupon.discountType === CouponDiscountType.FREE_SHIPPING) {
        return `Free delivery for orders exceeding $${coupon.minimumOrderAmount.toFixed(2)}`;
    }
    if (coupon.discountType === CouponDiscountType.FIXED) {
        return `$${coupon.discountValue.toFixed(2)} off for orders exceeding $${coupon.minimumOrderAmount.toFixed(2)}`;
    }
    return null;
};
