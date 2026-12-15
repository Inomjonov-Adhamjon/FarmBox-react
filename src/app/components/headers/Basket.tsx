import React from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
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
import { CouponDiscountType } from "../../../lib/enums/coupon.enum";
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
  const knownCouponStores = React.useRef(new Set(
    cartItems.map((item) => item.storeId).filter((storeId): storeId is string => Boolean(storeId))
  ));
  const [couponsByStore, setCouponsByStore] = React.useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    cartItems.forEach((item) => {
      if (item.storeId && item.couponCode && !initial[item.storeId]) {
        initial[item.storeId] = item.couponCode;
      }
    });
    return initial;
  });

  const storeGroups = cartItems.reduce<Record<string, CartItem[]>>((groups, item) => {
    if (item.storeId) (groups[item.storeId] ??= []).push(item);
    return groups;
  }, {});

  React.useEffect(() => {
    setCouponsByStore((current) => {
      const next = { ...current };
      cartItems.forEach((item) => {
        if (item.storeId && item.couponCode && !knownCouponStores.current.has(item.storeId)) {
          next[item.storeId] = item.couponCode;
          knownCouponStores.current.add(item.storeId);
        }
      });
      return next;
    });
  }, [cartItems]);

  const itemsPrice = cartItems.reduce(
    (total: number, item: CartItem) =>
      total + getProductPriceForQuantity(item.price, item.quantity, item.productUnit),
    0,
  );

  const couponAdjustmentsByStore = Object.entries(storeGroups).reduce<Record<string, {
    discountAmount: number;
    priceFactor: number;
    freeShipping: boolean;
    minimumShortfall: number;
  }>>((adjustments, [storeId, items]) => {
    const selectedCode = (couponsByStore[storeId] ?? "").trim().toUpperCase();
    const eligibleItems = items.filter((item) =>
      item.couponDetails?.couponCode.toUpperCase() === selectedCode &&
      item.couponCode?.toUpperCase() === selectedCode
    );
    const coupon = eligibleItems[0]?.couponDetails;
    if (!coupon) return adjustments;

    const eligibleSubtotal = eligibleItems.reduce(
      (sum, item) => sum + getProductPriceForQuantity(item.price, item.quantity, item.productUnit),
      0,
    );
    const minimumShortfall = Math.max(0, (coupon.minimumOrderAmount ?? 0) - eligibleSubtotal);

    if (minimumShortfall > 0) {
      adjustments[storeId] = {
        discountAmount: 0,
        priceFactor: 1,
        freeShipping: false,
        minimumShortfall,
      };
    } else if (coupon.discountType === CouponDiscountType.PERCENTAGE) {
      const priceFactor = Math.max(0, 1 - coupon.discountValue / 100);
      adjustments[storeId] = {
        discountAmount: eligibleSubtotal * (1 - priceFactor),
        priceFactor,
        freeShipping: false,
        minimumShortfall,
      };
    } else if (coupon.discountType === CouponDiscountType.FIXED) {
      const discountAmount = Math.min(eligibleSubtotal, coupon.discountValue);
      adjustments[storeId] = {
        discountAmount,
        priceFactor: eligibleSubtotal > 0 ? (eligibleSubtotal - discountAmount) / eligibleSubtotal : 1,
        freeShipping: false,
        minimumShortfall,
      };
    } else {
      adjustments[storeId] = {
        discountAmount: 0,
        priceFactor: 1,
        freeShipping: true,
        minimumShortfall,
      };
    }
    return adjustments;
  }, {});

  const couponDiscount = Object.values(couponAdjustmentsByStore)
    .reduce((total, adjustment) => total + adjustment.discountAmount, 0);
  const discountedSubtotal = Math.max(0, itemsPrice - couponDiscount);
  const hasFreeShippingCoupon = Object.values(couponAdjustmentsByStore)
    .some((adjustment) => adjustment.freeShipping);

  const shippingCost: number = itemsPrice < 100 ? 5 : 0;
  const displayedShippingCost = hasFreeShippingCoupon ? 0 : shippingCost;
  const totalPrice = discountedSubtotal + displayedShippingCost;
  const hasCouponBelowMinimum = Object.values(couponAdjustmentsByStore)
    .some((adjustment) => adjustment.minimumShortfall > 0);

  const getItemPriceFactor = (item: CartItem): number => {
    if (!item.storeId) return 1;
    const selectedCode = (couponsByStore[item.storeId] ?? "").trim().toUpperCase();
    if (!selectedCode || item.couponCode?.toUpperCase() !== selectedCode ||
        item.couponDetails?.couponCode.toUpperCase() !== selectedCode) return 1;
    return couponAdjustmentsByStore[item.storeId]?.priceFactor ?? 1;
  };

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
      if (hasCouponBelowMinimum) {
        throw new Error("Meet each coupon's minimum order amount before placing your order.");
      }
      handleClose();
      if (!authMember) throw new Error(Messages.error2);

      const order = new OrderService();
      const appliedCoupons = Object.fromEntries(
        Object.entries(couponsByStore)
          .map(([storeId, code]) => [storeId, code.trim()])
          .filter(([, code]) => Boolean(code))
      ) as Record<string, string>;
      await order.createOrder(cartItems, appliedCoupons);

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
            border: "1px solid var(--color-border)",
            borderRadius: "18px",
            boxShadow: "0 16px 40px rgba(var(--color-secondary-rgb), 0.18)",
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
                        {getItemPriceFactor(item) < 1 ? (
                          <>
                            <del>{currencyFormatter.format(item.price)}</del>{" "}
                            <strong className="basket-coupon-price">
                              {currencyFormatter.format(item.price * getItemPriceFactor(item))}
                            </strong>
                          </>
                        ) : currencyFormatter.format(item.price)}
                        {item.productUnit ? ` / ${getProductPriceUnitLabel(item.productUnit)}` : " each"}
                      </Typography>
                      <Typography className="basket-item-line-total">
                        {getItemPriceFactor(item) < 1 ? (
                          <>
                            <del>{currencyFormatter.format(getProductPriceForQuantity(item.price, item.quantity, item.productUnit))}</del>{" "}
                            <strong className="basket-coupon-price">
                              {currencyFormatter.format(getProductPriceForQuantity(item.price * getItemPriceFactor(item), item.quantity, item.productUnit))}
                            </strong>
                          </>
                        ) : currencyFormatter.format(getProductPriceForQuantity(item.price, item.quantity, item.productUnit))}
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
                {Object.entries(storeGroups).map(([storeId, items]) => (
                  (() => {
                    const couponOptions = Array.from(new Set(
                      items.map((item) => item.couponCode).filter((code): code is string => Boolean(code))
                    ));
                    return <Box className="basket-coupon-field" key={storeId}>
                      <TextField
                        fullWidth
                        size="small"
                        label={`Coupon for ${items[0].name}${items.length > 1 ? ` + ${items.length - 1} more` : ""}`}
                        placeholder="Enter coupon code"
                        value={couponsByStore[storeId] ?? ""}
                        onChange={(event) => setCouponsByStore((current) => ({
                          ...current,
                          [storeId]: event.target.value.toUpperCase(),
                        }))}
                        inputProps={{ "aria-label": `Coupon code for ${items.map((item) => item.name).join(", ")}` }}
                      />
                    {couponAdjustmentsByStore[storeId]?.minimumShortfall > 0 && (
                      <Typography variant="caption" color="error">
                        Add {currencyFormatter.format(couponAdjustmentsByStore[storeId].minimumShortfall)} more to meet the coupon minimum.
                      </Typography>
                    )}
                      {couponOptions.length > 1 && (
                        <Box className="basket-coupon-options">
                          <Typography variant="caption" color="text.secondary">
                            Choose one product coupon:
                          </Typography>
                          {couponOptions.map((code) => (
                            <Button
                              key={code}
                              size="small"
                              onClick={() => setCouponsByStore((current) => ({ ...current, [storeId]: code }))}
                            >
                              {code}
                            </Button>
                          ))}
                        </Box>
                      )}
                      {couponOptions.length === 1 && (
                      <Typography variant="caption" color="text.secondary">
                        Product coupon prefilled. One coupon applies to this store’s order.
                      </Typography>
                      )}
                    </Box>;
                  })()
                ))}
                <Box className="basket-summary-line">
                  <span>Subtotal</span>
                  <span className="basket-subtotal-values">
                    {couponDiscount > 0 && <del>{currencyFormatter.format(itemsPrice)}</del>}
                    <strong className={couponDiscount > 0 ? "basket-coupon-price" : ""}>
                      {currencyFormatter.format(discountedSubtotal)}
                    </strong>
                  </span>
                </Box>
                <Box className="basket-summary-line">
                  <span>Delivery</span>
                  <span>
                    {displayedShippingCost === 0 ? (
                      hasFreeShippingCoupon && shippingCost > 0 ? <><del>{currencyFormatter.format(shippingCost)}</del> <strong className="basket-coupon-price">Free</strong></> : "Free"
                    ) : currencyFormatter.format(displayedShippingCost)}
                  </span>
                </Box>
                <Box className="basket-summary-total">
                  <span>Total</span>
                  <span>{currencyFormatter.format(totalPrice)}</span>
                </Box>
                {Object.values(couponsByStore).some((code) => code.trim()) && (
                  <Typography className="basket-coupon-note" variant="caption" color="text.secondary">
                    Coupon eligibility and discounts are confirmed when you place the order.
                  </Typography>
                )}
                <Button
                  className="basket-order-button"
                  onClick={proceedOrderHandler}
                  disabled={hasCouponBelowMinimum}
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
