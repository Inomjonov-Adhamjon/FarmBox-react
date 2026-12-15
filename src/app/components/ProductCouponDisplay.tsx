import { ProductCouponSummary } from "../../lib/types/product";
import {
    getCouponAppliedPrice,
    getProductCouponBadge,
    getProductCouponTerms,
} from "../../lib/utils/productCoupon";

interface ProductCouponBadgeProps {
    coupon: ProductCouponSummary;
}

export function ProductCouponBadge({ coupon }: ProductCouponBadgeProps) {
    return <span className="product-image-coupon-badge">{getProductCouponBadge(coupon)}</span>;
}

interface ProductCouponPricingProps {
    price: number;
    coupon: ProductCouponSummary | null;
    unitLabel?: string;
    className?: string;
}

export function ProductCouponPricing({ price, coupon, unitLabel, className = "" }: ProductCouponPricingProps) {
    const couponPrice = coupon ? getCouponAppliedPrice(price, coupon) : null;
    const terms = coupon ? getProductCouponTerms(coupon) : null;

    return (
        <div className={`product-coupon-pricing ${className}`.trim()}>
            <div className="product-coupon-pricing-row">
                {coupon && couponPrice !== null && (
                    <strong className="product-coupon-discount">{coupon.discountValue}%</strong>
                )}
                <strong className={`product-coupon-current-price${couponPrice !== null ? " is-discounted" : ""}`}>
                    ${Number(couponPrice ?? price).toFixed(2)}
                </strong>
                {couponPrice !== null && <del className="product-price-original">${Number(price).toFixed(2)}</del>}
                {unitLabel && <span className="product-coupon-unit">{unitLabel}</span>}
            </div>
            {terms && <small className="product-coupon-terms">{terms}</small>}
        </div>
    );
}
