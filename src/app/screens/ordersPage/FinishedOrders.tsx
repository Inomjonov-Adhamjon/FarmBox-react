import React from "react";
import { Box, Stack } from "@mui/material";
import TabPanel from "@mui/lab/TabPanel";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import PauseIcon from "@mui/icons-material/Pause";
import ImageWithPlaceholder from "../../components/ImageWithPlaceholder";

import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveFinishedOrders } from "./selector";
import { Product } from "../../../lib/types/product";
import { serverApi } from "../../../lib/config";
import { Order, OrderItem } from "../../../lib/types/order";
import {
  formatProductQuantity,
  getPricePerDisplayUnit,
  getProductPriceUnitLabel,
} from "../../../lib/enums/product.enum";

/**  Redux Slice and Selector**/
const finishedOrdersDishesRetriever = createSelector(
  retrieveFinishedOrders,
  (finishedOrders) => ({ finishedOrders })
);

export default function FinishedOrders() {
  const { finishedOrders } = useSelector(finishedOrdersDishesRetriever);


  return (
    <TabPanel value={"3"}>
      <Stack>
        {finishedOrders.map((order: Order) => {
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
              </Box>
            </Box>
          );
        })}

        {!finishedOrders || (finishedOrders.length === 0 && (
          <Box display={"flex"} flexDirection={"row"} justifyContent={"center"}>
            <ImageWithPlaceholder alt="No orders" style={{ width: 300, height: 300 }} />
          </Box>
        ))}
      </Stack>
    </TabPanel>
  );
}
