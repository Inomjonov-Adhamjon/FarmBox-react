import React from "react";
import { CouponDiscountType } from "../../../lib/enums/coupon.enum";
import { Order } from "../../../lib/types/order";

const money = (amount: number): string => `$${Number(amount ?? 0).toFixed(2)}`;

export default function OrderSummary({ order }: { order: Order }) {
  const discount = Number(order.orderDiscount ?? 0);
  const subtotal = Number(order.orderSubtotal ?? (order.orderTotal - order.orderDelivery + discount));
  const isFreeShippingCoupon = order.couponDiscountType === CouponDiscountType.FREE_SHIPPING;

  return (
    <div className="order-summary-breakdown">
      <div className="order-summary-row">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      {(discount > 0 || isFreeShippingCoupon) && (
        <div className="order-summary-row order-summary-discount">
          <span>Coupon{order.couponCode ? ` (${order.couponCode})` : ""}</span>
          <span>{isFreeShippingCoupon ? "−Free delivery" : `−${money(discount)}`}</span>
        </div>
      )}
      <div className="order-summary-row">
        <span>Delivery</span>
        <span>{isFreeShippingCoupon || order.orderDelivery === 0 ? "$0.00" : money(order.orderDelivery)}</span>
      </div>
      <div className="order-summary-row order-summary-total">
        <span>Total</span>
        <span>{money(order.orderTotal)}</span>
      </div>
    </div>
  );
}
