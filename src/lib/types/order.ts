
import { OrderStatus } from "../enums/order.enum";
import { CouponDiscountType } from "../enums/coupon.enum";
import { Product } from "./product";

export interface OrderItemInput {
    itemQuantity: number;
    itemPrice: number;
    productId: string;
    orderId?: string;
}

export interface OrderItem {
    _id: string;
    itemQuantity: number;
    itemPrice: number;
    orderId: string;
    productId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Order {
    _id: string;
    orderTotal: number;
    orderDelivery: number;
    orderSubtotal?: number;
    orderDiscount?: number;
    couponId?: string;
    couponCode?: string;
    couponDiscountType?: CouponDiscountType;
    orderStatus: OrderStatus;
    memberId: string;
    createdAt: Date;
    updatedAt: Date;
    // From Aggregation
    orderItems: OrderItem[];
    productData: Product[];
}

export interface StoreOrderCustomer {
    memberName: string;
    memberPhone: string;
    memberAddress?: string;
}

export interface StoreOrder extends Omit<Order, "memberId"> {
    storeOrderStatus: OrderStatus;
    memberId: StoreOrderCustomer;
}

export interface OrderInquiry {
    page: number;
    limit: number;
    orderStatus: OrderStatus
}


export interface OrderUpdateInput {
    orderId: string;
    orderStatus: OrderStatus;
}
