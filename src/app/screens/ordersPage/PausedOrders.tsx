import React from "react";
import { Box, Stack } from "@mui/material";
import Button from "@mui/material/Button";
import TabPanel from "@mui/lab/TabPanel";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import PauseIcon from "@mui/icons-material/Pause";
import ImageWithPlaceholder from "../../components/ImageWithPlaceholder";


import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrievePausedOrders } from "./selector";
import { Product } from "../../../lib/types/product";
import { Messages, serverApi } from "../../../lib/config";
import { Order, OrderItem, OrderUpdateInput } from "../../../lib/types/order";
import { T } from "../../../lib/types/common";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { OrderStatus } from "../../../lib/enums/order.enum";
import {
  formatProductQuantity,
  getPricePerDisplayUnit,
  getProductPriceUnitLabel,
} from "../../../lib/enums/product.enum";
import { useGlobals } from "../../hooks/useGlobals";
import OrderService from "../../services/Order.service";

/**  Redux Slice and Selector**/
const pausedOrdersDishesRetriever = createSelector(
  retrievePausedOrders,
  (pausedOrder) => ({ pausedOrder })
);

interface PausedOrdersProps {
  setValue: (input: string) => void
}

export default function PausedOrders(props: PausedOrdersProps) {
  const { setValue } = props
  const { authMember, setOrderBuilder } = useGlobals();
  const { pausedOrder } = useSelector(pausedOrdersDishesRetriever);

  /** HANDLERS**/

  const deleteOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);

      const orderId = e.target.value;
      const input: OrderUpdateInput = {
        orderId: orderId,
        orderStatus: OrderStatus.DELETE
      };

      const confirmation = window.confirm("Do you want to delete the order?");
      if (confirmation) {
        const order = new OrderService()
        await order.updateOrder(input);
        setOrderBuilder(new Date())
      }
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  const processOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      // PAYMENT
      const orderId = e.target.value;
      const input: OrderUpdateInput = {
        orderId: orderId,
        orderStatus: OrderStatus.PROCESS
      };

      const confirmation = window.confirm("Do you want to proceed with payment?");
      if (confirmation) {
        const order = new OrderService()
        await order.updateOrder(input);
        setValue("2")
        setOrderBuilder(new Date())
      }
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }


  }


  return (
    <TabPanel value={"1"}>
      <Stack>
        {pausedOrder.map((order: Order) => {
          return (
            <Box key={order._id} className={"order-main-box"}>
              <Box className={"order-box-scroll"}>
                {order?.orderItems?.map((item: OrderItem) => {
                  const product: Product = order.productData.filter((ele: Product) => item.productId === ele._id)[0];
                  const imagePath = product.productImages[0]
                    ? `${serverApi}/${product.productImages[0]}`
                    : undefined;
                  return (
                    <Box key={item._id} className={"orders-name-price"}>
                      <ImageWithPlaceholder
                        src={imagePath}
                        className={"order-dish-img"}
                        alt={product.productName}
                      />
                      <p className={"title-dish"}>{product.productName}</p>
                      <Box className={"price-box"}>
                        <p>
                          ${getPricePerDisplayUnit(item.itemPrice, product.productUnit).toFixed(2)} /{" "}
                          {getProductPriceUnitLabel(product.productUnit)}
                        </p>
                        <CloseIcon className="order-line-icon" aria-hidden="true" />
                        <p>{formatProductQuantity(item.itemQuantity, product.productUnit)}</p>
                        <PauseIcon className="order-line-icon" aria-hidden="true" />
                        <p style={{ marginLeft: "15px" }}>${item.itemQuantity * item.itemPrice}</p>
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              <Box className={"total-price-box"}>
                <Box className={"box-total"}>
                  <p>Product price</p>
                  <p>${order.orderTotal - order.orderDelivery}</p>
                  <AddIcon className="order-summary-icon" sx={{ ml: "20px" }} aria-hidden="true" />
                  <p>Delivery cost</p>
                  <p>${order.orderDelivery}</p>
                  <PauseIcon className="order-summary-icon" sx={{ ml: "20px" }} aria-hidden="true" />
                  <p>Total</p>
                  <p>${order.orderTotal}</p>
                </Box>
                <Button
                  value={order._id}
                  variant="contained"
                  color="secondary"
                  className={"cancel-button"}
                  onClick={deleteOrderHandler}
                >
                  Cancel
                </Button>
                <Button
                  value={order._id}
                  variant="contained"
                  className={"pay-button"}
                  onClick={processOrderHandler}
                >
                  Payment
                </Button>
              </Box>
            </Box>
          );
        })}

        {!pausedOrder || (pausedOrder.length === 0 && (
          <Box display={"flex"} flexDirection={"row"} justifyContent={"center"}>
            <ImageWithPlaceholder alt="No orders" style={{ width: 300, height: 300 }} />
          </Box>
        ))}
      </Stack>
    </TabPanel>
  );
}
