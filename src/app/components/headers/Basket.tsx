import React from "react";
import { Box, Button, Typography } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import Menu from "@mui/material/Menu";
import AddIcon from "@mui/icons-material/Add";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ImageWithPlaceholder from "../ImageWithPlaceholder";
import { useHistory } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import { Messages, serverApi } from "../../../lib/config";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { useGlobals } from "../../hooks/useGlobals";
import OrderService from "../../services/Order.service";
import { MemberType } from "../../../lib/enums/member.enum";
import {
  formatProductQuantity,
  getProductPriceForQuantity,
  getProductPriceUnitLabel,
  getProductQuantityStep,
} from "../../../lib/enums/product.enum";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

interface BasketProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
};

export default function Basket(props: BasketProps) {
  const { cartItems, onAdd, onRemove, onDelete, onDeleteAll } = props
  const { authMember, setOrderBuilder } = useGlobals()
  const history = useHistory();

  const itemsPrice = cartItems.reduce(
    (total: number, item: CartItem) =>
      total + getProductPriceForQuantity(item.price, item.quantity, item.productUnit),
    0,
  );

  const shippingCost: number = itemsPrice < 100 ? 5 : 0;
  const totalPrice = itemsPrice + shippingCost;

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);


  /** HANDLERS **/
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(e.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const proceedOrderHandler = async () => {
    try {
      handleClose();
      if (!authMember) throw new Error(Messages.error2);

      const order = new OrderService();
      await order.createOrder(cartItems);

      onDeleteAll();
      // Refresh Via Context
      setOrderBuilder(new Date())
      history.push("/orders");

    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then()
    }
  }

  if (authMember?.memberType === MemberType.SHOP) return null;

  return (
    <Box className={"hover-line"}>
      <IconButton
        className="basket-trigger"
        aria-label={`Open cart, ${cartItems.length} item types`}
        id="basket-button"
        aria-controls={open ? "basket-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleClick}
      >
        <Badge className="basket-badge" badgeContent={cartItems.length} color="primary">
          <ShoppingCartIcon aria-hidden="true" />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        id="basket-menu"
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 0,
          sx: {
            mt: 1.5,
            width: 440,
            maxWidth: "calc(100vw - 24px)",
            overflow: "hidden",
            border: "1px solid #E1E9E0",
            borderRadius: "18px",
            boxShadow: "0 16px 40px rgba(23, 48, 28, 0.18)",
          },
        }}
        MenuListProps={{ className: "basket-menu-list" }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <Box className="basket-frame">
          <Box className="basket-header">
            <Box>
              <Typography className="basket-title">Your cart</Typography>
              <Typography className="basket-subtitle">
                {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
              </Typography>
            </Box>
            {cartItems.length > 0 && (
              <Button
                className="basket-clear-button"
                startIcon={<DeleteForeverIcon />}
                onClick={onDeleteAll}
              >
                Clear cart
              </Button>
            )}
          </Box>

          {cartItems.length === 0 ? (
            <Box className="basket-empty">
              <ShoppingCartIcon className="basket-empty-icon" />
              <Typography className="basket-empty-title">Your cart is empty</Typography>
              <Typography className="basket-empty-copy">
                Add fresh picks and they’ll show up here.
              </Typography>
            </Box>
          ) : (
            <>
              <Box className="basket-items" role="list">
                {cartItems.map((item: CartItem) => (
                  <Box className="basket-item" key={item._id} role="listitem">
                    <ImageWithPlaceholder
                      src={item.image ? `${serverApi}/${item.image}` : undefined}
                      className="basket-item-image"
                      alt={item.name}
                    />
                    <Box className="basket-item-details">
                      <Typography className="basket-item-name">{item.name}</Typography>
                      <Typography className="basket-item-price">
                        {currencyFormatter.format(item.price)}
                        {item.productUnit
                          ? ` / ${getProductPriceUnitLabel(item.productUnit)}`
                          : " each"}
                      </Typography>
                      <Typography className="basket-item-line-total">
                        {currencyFormatter.format(
                          getProductPriceForQuantity(item.price, item.quantity, item.productUnit),
                        )}
                      </Typography>
                    </Box>
                    <Box className="basket-quantity">
                      <IconButton
                        className="basket-quantity-button"
                        aria-label={`Decrease ${item.name} by ${formatProductQuantity(
                          getProductQuantityStep(item.productUnit),
                          item.productUnit,
                        )}`}
                        onClick={() => onRemove(item)}
                        size="small"
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                      <span className="basket-quantity-value">
                        {formatProductQuantity(item.quantity, item.productUnit)}
                      </span>
                      <IconButton
                        className="basket-quantity-button"
                        aria-label={`Increase ${item.name} by ${formatProductQuantity(
                          getProductQuantityStep(item.productUnit),
                          item.productUnit,
                        )}`}
                        onClick={() => onAdd(item)}
                        size="small"
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Box>
                    <IconButton
                      className="basket-remove-button"
                      aria-label={`Remove ${item.name} from cart`}
                      onClick={() => onDelete(item)}
                      size="small"
                    >
                      <CloseRoundedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </Box>

              <Box className="basket-summary">
                <Box className="basket-summary-line">
                  <span>Subtotal</span>
                  <span>{currencyFormatter.format(itemsPrice)}</span>
                </Box>
                <Box className="basket-summary-line">
                  <span>Delivery</span>
                  <span>{shippingCost === 0 ? "Free" : currencyFormatter.format(shippingCost)}</span>
                </Box>
                <Box className="basket-summary-total">
                  <span>Total</span>
                  <span>{currencyFormatter.format(totalPrice)}</span>
                </Box>
                <Button
                  className="basket-order-button"
                  onClick={proceedOrderHandler}
                  startIcon={<ShoppingCartIcon />}
                  variant="contained"
                  fullWidth
                >
                  Place order
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Menu>
    </Box>
  );
}