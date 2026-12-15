import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Box,
    Button,
    Chip,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { formatProductQuantity } from "../../../lib/enums/product.enum";
import { OrderItem, StoreOrder } from "../../../lib/types/order";
import { Product } from "../../../lib/types/product";
import OrderService from "../../services/Order.service";
import { useGlobals } from "../../hooks/useGlobals";
import { AppDispatch, RootState } from "../../store";
import { setStoreOrders, updateStoreOrderStatus } from "./slice";
import { selectStoreOrders, selectStoreOrdersLoaded } from "./selector";

const isWaitingForStoreApproval = (error: unknown): boolean => {
    if (!axios.isAxiosError(error) || error.response?.status !== 403) return false;

    const responseData: unknown = error.response.data;
    return typeof responseData === "object" &&
        responseData !== null &&
        "message" in responseData &&
        responseData.message === "Your store is waiting for approval.";
};

const STORE_APPROVAL_MESSAGE =
    "We have received your request. Please wait until your store is approved.";

const orderStages = [
    { status: OrderStatus.PAUSE, label: "New" },
    { status: OrderStatus.PROCESS, label: "Preparing" },
    { status: OrderStatus.FINISH, label: "Sent" },
];

export default function StoreOrders() {
    const { authMember } = useGlobals();
    const storeId = authMember?._id;
    const dispatch = useDispatch<AppDispatch>();
    const orders = useSelector((state: RootState) => selectStoreOrders(state, storeId));
    const ordersLoaded = useSelector((state: RootState) => selectStoreOrdersLoaded(state, storeId));
    const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(OrderStatus.PAUSE);
    const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
    const [loading, setLoading] = useState(!ordersLoaded);
    const [loadError, setLoadError] = useState(false);
    const [waitingForApproval, setWaitingForApproval] = useState(false);
    const [updateError, setUpdateError] = useState(false);
    const hasCachedOrders = useRef(ordersLoaded);

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }

        let isMounted = true;
        if (!hasCachedOrders.current) setLoading(true);

        new OrderService()
            .getStoreOrders()
            .then((data) => {
                if (!isMounted) return;
                dispatch(setStoreOrders({ storeId, orders: data }));
                setWaitingForApproval(false);
                setLoadError(false);
            })
            .catch((error) => {
                console.error("Could not load store orders:", error);
                if (!isMounted) return;
                if (isWaitingForStoreApproval(error)) {
                    setWaitingForApproval(true);
                } else if (!hasCachedOrders.current) {
                    setLoadError(true);
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [dispatch, storeId]);

    const updateOrderStatus = async (order: StoreOrder) => {
        const nextStatus =
            order.storeOrderStatus === OrderStatus.PAUSE
                ? OrderStatus.PROCESS
                : OrderStatus.FINISH;

        setUpdatingOrderId(order._id);
        setUpdateError(false);
        try {
            const updatedOrder = await new OrderService().updateStoreOrder(order._id, nextStatus);
            if (storeId) {
                dispatch(updateStoreOrderStatus({
                    storeId,
                    orderId: order._id,
                    storeOrderStatus: updatedOrder.storeOrderStatus,
                }));
            }
            setSelectedStatus(updatedOrder.storeOrderStatus);
        } catch (error) {
            console.error("Could not update store order:", error);
            if (isWaitingForStoreApproval(error)) {
                setWaitingForApproval(true);
                setUpdateError(false);
            } else {
                setUpdateError(true);
            }
        } finally {
            setUpdatingOrderId(null);
        }
    };

    const visibleOrders = orders.filter((order) => order.storeOrderStatus === selectedStatus);

    if (waitingForApproval) {
        return (
            <Box className="store-dashboard-section">
                <Typography role="status">{STORE_APPROVAL_MESSAGE}</Typography>
            </Box>
        );
    }

    return (
        <Box className="store-dashboard-section">
            <Stack direction="row" spacing={1} className="store-order-stages">
                {orderStages.map((stage) => (
                    <Button
                        key={stage.status}
                        variant={selectedStatus === stage.status ? "contained" : "outlined"}
                        onClick={() => setSelectedStatus(stage.status)}
                    >
                        {stage.label}
                    </Button>
                ))}
            </Stack>
            {updateError && (
                <Typography color="error" role="alert">
                    Could not update the order status. Please try again.
                </Typography>
            )}
            {loading ? (
                <Typography>Loading your orders...</Typography>
            ) : loadError ? (
                <Typography color="error">Could not load your orders. Please try again later.</Typography>
            ) : visibleOrders.length === 0 ? (
                <Typography>No {orderStages.find((stage) => stage.status === selectedStatus)?.label.toLowerCase()} orders.</Typography>
            ) : (
                <TableContainer className="store-orders-table-container store-dashboard-table-container">
                    <Table className="store-orders-table store-dashboard-table" aria-label="Store orders">
                        <TableHead>
                            <TableRow>
                                <TableCell align="center">Order</TableCell>
                                <TableCell align="center">Order date</TableCell>
                                <TableCell align="center">Customer</TableCell>
                                <TableCell align="center">Items</TableCell>
                                <TableCell align="center">Amount</TableCell>
                                <TableCell align="center">Coupon deduction</TableCell>
                                <TableCell align="center">Total</TableCell>
                                <TableCell align="center">Status</TableCell>
                                <TableCell align="center">Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {visibleOrders.map((order) => {
                                const customer = typeof order.memberId === "object" ? order.memberId : undefined;
                                const orderSubtotal = order.orderSubtotal ??
                                    order.orderTotal - order.orderDelivery + (order.orderDiscount ?? 0);

                                return (
                                    <TableRow key={order._id}>
                                        <TableCell className="store-order-number" align="center">
                                            #{order._id.slice(-6)}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Typography variant="body2">
                                                {new Date(order.createdAt).toLocaleDateString()}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {new Date(order.createdAt).toLocaleTimeString(undefined, {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    second: "2-digit",
                                                })}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Typography className="store-order-customer-name" align="center">
                                                {customer?.memberName ?? "Customer details unavailable"}
                                            </Typography>
                                            {customer?.memberPhone && (
                                                <Typography variant="body2" align="center">{customer.memberPhone}</Typography>
                                            )}
                                            {customer?.memberAddress && (
                                                <Typography variant="body2" align="center">{customer.memberAddress}</Typography>
                                            )}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Stack spacing={0.5}>
                                                {order.orderItems.map((item: OrderItem) => {
                                                    const product: Product | undefined = order.productData.find(
                                                        (entry) => entry._id === item.productId
                                                    );

                                                    return (
                                                        <Typography variant="body2" align="center" key={item._id}>
                                                            {product?.productName ?? "Product"} ×{" "}
                                                            {formatProductQuantity(item.itemQuantity, product?.productUnit)}
                                                        </Typography>
                                                    );
                                                })}
                                            </Stack>
                                        </TableCell>
                                        <TableCell align="center">
                                            ${orderSubtotal.toFixed(2)}
                                        </TableCell>
                                        <TableCell align="center">
                                            ${(order.orderDiscount ?? 0).toFixed(2)}
                                        </TableCell>
                                        <TableCell align="center">${order.orderTotal.toFixed(2)}</TableCell>
                                        <TableCell align="center">
                                            <Chip
                                                className={`store-order-status store-order-status-${order.storeOrderStatus.toLowerCase()}`}
                                                size="small"
                                                label={orderStages.find((stage) => stage.status === order.storeOrderStatus)?.label ?? order.storeOrderStatus}
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            {order.storeOrderStatus !== OrderStatus.FINISH && (
                                                <Button
                                                    className="store-order-action"
                                                    variant="outlined"
                                                    disabled={updatingOrderId === order._id}
                                                    onClick={() => updateOrderStatus(order)}
                                                >
                                                    {updatingOrderId === order._id
                                                        ? "Updating..."
                                                        : order.storeOrderStatus === OrderStatus.PAUSE
                                                            ? "Start preparing"
                                                            : "Mark as sent"}
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
}
