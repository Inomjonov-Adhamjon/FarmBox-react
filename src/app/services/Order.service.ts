import axios from "axios";
import { serverApi } from "../../lib/config";
import { Order, OrderInquiry, OrderItemInput, OrderUpdateInput, StoreOrder } from "../../lib/types/order";
import { CartItem } from "../../lib/types/search";
import { getPricePerBaseUnit } from "../../lib/enums/product.enum";



class OrderService {
    private readonly path: string

    constructor() {
        this.path = serverApi;
    }

    public async createOrder(
        input: CartItem[],
        couponsByStore: Record<string, string> = {}
    ): Promise<Order[]> {
        try {
            const orderItems: OrderItemInput[] = input.map((cartItem: CartItem) => {
                return {
                    itemQuantity: cartItem.quantity,
                    itemPrice: getPricePerBaseUnit(cartItem.price, cartItem.productUnit),
                    productId: cartItem._id

                };
            });

            const url = `${this.path}/order/create`;
            const result = await axios.post<{ result: Order[] }>(
                url,
                { items: orderItems, couponsByStore },
                { withCredentials: true }
            );
            console.log("createOrder", result);

            return result.data.result;
        } catch (err) {
            console.log("error, createOrder", err);
            throw err
        }
    }

    public async getMyOrders(input: OrderInquiry): Promise<Order[]> {
        try {
            //   axios.defaults.withCredentials = true;
            const url = `${this.path}/order/all`;
            const query = `?page=${input.page}&limit=${input.limit}&orderStatus=${input.orderStatus}`;

            const result = await axios.get(url + query, { withCredentials: true });
            console.log("getMyOrders", result);

            return result.data
        } catch (err) {
            console.log("error, getMyOrders", err);
            throw err
        }
    }

    public async updateOrder(input: OrderUpdateInput): Promise<Order> {
        try {
            const url = `${this.path}/order/update`;
            const result = await axios.post(url, input, { withCredentials: true });
            console.log("updateOrder", result);

            return result.data;
        } catch (err) {
            console.log("error, updateOrder", err);
            throw err
        }
    }

    public async getStoreOrders(): Promise<StoreOrder[]> {
        try {
            const result = await axios.get(`${this.path}/storeOrder/all`, {
                withCredentials: true,
            });
            return result.data;
        } catch (err) {
            console.log("error, getStoreOrders:", err);
            throw err;
        }
    }

    public async updateStoreOrder(orderId: string, storeOrderStatus: OrderUpdateInput["orderStatus"]): Promise<StoreOrder> {
        try {
            const result = await axios.post(
                `${this.path}/storeOrder/update/${orderId}`,
                { storeOrderStatus },
                { withCredentials: true }
            );
            return result.data.order;
        } catch (err) {
            console.log("error, updateStoreOrder:", err);
            throw err;
        }
    }

};

export default OrderService
