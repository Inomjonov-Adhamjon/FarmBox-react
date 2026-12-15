import React, { useEffect, useState } from "react";
import { Box, Button, Chip, CircularProgress, Container, Divider, Typography } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { useParams, Link as RouterLink } from "react-router-dom";
import { Navigation } from "swiper";
import "swiper/css";
import "swiper/css/navigation";

import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { setChosenProduct } from "./slice";
import {
  formatProductQuantity,
  getProductPriceUnitLabel,
  getProductQuantityStep,
  ProductUnit,
} from "../../../lib/enums/product.enum";
import { createSelector } from "reselect"
import { retrieveChosenProduct, retrieveProducts } from "./selector";
import { retrieveNewProducts, retrievePopularProducts } from "../homePage/selector";
import ProductService from "../../services/Product.Service";
import MemberService from "../../services/Member.Service";
import { Store } from "../../../lib/types/member";
import { serverApi } from "../../../lib/config";
import { CartItem } from "../../../lib/types/search";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberType } from "../../../lib/enums/member.enum";
import { getProductCoupon } from "../../../lib/utils/productCoupon";
import { ProductCouponBadge, ProductCouponPricing } from "../../components/ProductCouponDisplay";

/** REDUX SLICE & SELECTOR **/
const productsRetviever = createSelector(
  retrieveChosenProduct,
  retrievePopularProducts,
  retrieveNewProducts,
  retrieveProducts,
  (chosenProduct, popularProducts, newProducts, products) => ({
    chosenProduct,
    cachedProducts: [...popularProducts, ...newProducts, ...products],
  }),
);

interface ChosenProductsProps {
  onAdd: (item: CartItem) => void
}



export default function ChosenProduct(props: ChosenProductsProps) {
  const { onAdd } = props
  const { authMember } = useGlobals();
  const canAddToBasket = authMember?.memberType !== MemberType.SHOP;
  const { productId } = useParams<{ productId: string }>();
  const dispatch = useDispatch<Dispatch>();
  const { chosenProduct, cachedProducts } = useSelector(productsRetviever)
  const [store, setStore] = useState<Store | null>(null);
  const [isProductLoading, setIsProductLoading] = useState(true);
  const [productLoadError, setProductLoadError] = useState(false);

  useEffect(() => {
    const cachedProduct =
      chosenProduct?._id === productId
        ? chosenProduct
        : cachedProducts.find((product) => product._id === productId);

    if (cachedProduct) {
      if (chosenProduct?._id !== productId) {
        dispatch(setChosenProduct(cachedProduct));
      }
      setIsProductLoading(false);
      setProductLoadError(false);
      return;
    }

    let isMounted = true;
    setIsProductLoading(true);
    setProductLoadError(false);
    new ProductService()
      .getProduct(productId)
      .then((product) => {
        if (!isMounted) return;
        dispatch(setChosenProduct(product));
      })
      .catch((error) => {
        console.error("Could not load product detail:", error);
        if (isMounted) setProductLoadError(true);
      })
      .finally(() => {
        if (isMounted) setIsProductLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [cachedProducts, chosenProduct, dispatch, productId]);

  useEffect(() => {
    const product = chosenProduct?._id === productId ? chosenProduct : null;

    if (!product?.storeId) {
      setStore(null);
      return;
    }

    let isMounted = true;
    setStore(null);
    new MemberService()
      .getStoreById(product.storeId)
      .then((productStore) => {
        if (isMounted) setStore(productStore);
      })
      .catch((error) => {
        console.error("Could not load product store:", error);
      });

    return () => {
      isMounted = false;
    };
  }, [chosenProduct, productId]);

  const product = chosenProduct?._id === productId ? chosenProduct : null;
  if (!product) {
    return (
      <main className="chosen-product">
        <Container maxWidth="lg" className="product-detail-container">
          <Box
            className="product-detail-feedback"
            role={productLoadError ? "alert" : "status"}
          >
            {isProductLoading ? (
              <>
                <CircularProgress size={30} />
                <Typography>Loading product details...</Typography>
              </>
            ) : (
              <>
                <Typography variant="h2">
                  {productLoadError ? "We couldn’t load this product" : "Product not found"}
                </Typography>
                <Typography color="text.secondary">
                  {productLoadError
                    ? "Please try again in a moment."
                    : "This product may no longer be available."}
                </Typography>
                <Button component={RouterLink} to="/products" variant="outlined">
                  Browse products
                </Button>
              </>
            )}
          </Box>
        </Container>
      </main>
    );
  }

  const quantityStep = getProductQuantityStep(product.productUnit);
  const hasSellableQuantity = product.productLeftCount >= quantityStep;
  const addToCartLabel = product.productUnit === ProductUnit.GRAM ? "Add 100 g to cart" : "Add to cart";
  const productImages = product.productImages ?? [];
  const coupon = getProductCoupon(product.couponId);

  return (
    <main className="chosen-product">
      <Container maxWidth="lg" className="product-detail-container">
        <div className="product-detail-heading">
          <p className="product-detail-eyebrow">FarmBox selection</p>
          <h1>Product details</h1>
        </div>
        <div className="product-detail-grid">
          <section className="product-detail-gallery" aria-label="Product images">
            {coupon && <ProductCouponBadge coupon={coupon} />}
            {productImages.length > 0 ? (
              <Swiper
                loop={productImages.length > 1}
                navigation={productImages.length > 1}
                modules={[Navigation]}
                className="product-detail-swiper"
              >
                {productImages.map((image, index) => (
                  <SwiperSlide key={`${image}-${index}`}>
                    <img
                      className="product-detail-image"
                      src={`${serverApi}/${image}`}
                      alt={`${product.productName} ${index + 1}`}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="product-detail-image-empty">No product image available</div>
            )}
          </section>

          <section className="product-detail-card" aria-label="Product information">
            <div className="product-detail-meta">
              <Chip
                className="product-detail-category"
                label={product.productType.toLowerCase()}
                size="small"
              />
              <span className="product-detail-views">
                <RemoveRedEyeIcon aria-hidden="true" />
                {product.productViews} views
              </span>
            </div>

            <Typography component="h2" className="product-detail-name">
              {product.productName}
            </Typography>

            {store && (
              <div className="product-detail-store">
                <StorefrontOutlinedIcon aria-hidden="true" />
                <div>
                  <span className="product-detail-store-label">Sold by</span>
                  <strong>{store.storeName}</strong>
                </div>
                <a href={`tel:${store.storePhone}`}>
                  <PhoneOutlinedIcon aria-hidden="true" />
                  {store.storePhone}
                </a>
              </div>
            )}

            <p className="product-detail-description">
              {product.productDesc?.trim() || "No description provided for this product."}
            </p>

            <Divider />

            <div className="product-detail-purchase">
              <div>
                <span className="product-detail-price-label">
                  Price per {getProductPriceUnitLabel(product.productUnit)}
                </span>
                <ProductCouponPricing price={product.productPrice} coupon={coupon} unitLabel="" className="product-detail-coupon-pricing" />
              </div>
              <span className="product-detail-stock">
                {product.productLeftCount > 0
                  ? `${formatProductQuantity(product.productLeftCount, product.productUnit)} available`
                  : "Out of stock"}
              </span>
            </div>

            <div className="product-detail-action">
              <Button
                className="product-detail-add-button"
                variant="contained"
                disabled={!canAddToBasket || !hasSellableQuantity}
                onClick={() => onAdd({
                  _id: product._id,
                  quantity: quantityStep,
                  name: product.productName,
                  price: product.productPrice,
                  image: productImages[0] ?? "",
                  productUnit: product.productUnit,
                  storeId: product.storeId,
                  couponCode: coupon?.couponCode,
                  couponDetails: coupon ?? undefined,
                })}
              >
                {product.productLeftCount === 0
                  ? "Out of stock"
                  : product.productLeftCount < quantityStep
                    ? `Minimum ${formatProductQuantity(quantityStep, product.productUnit)}`
                  : addToCartLabel}
              </Button>
              {!canAddToBasket && product.productLeftCount > 0 && (
                <span className="product-detail-action-note">
                  Store accounts can’t add items to a basket.
                </span>
              )}
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}
