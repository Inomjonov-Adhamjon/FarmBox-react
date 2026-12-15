import React, { ChangeEvent, useEffect, useState } from "react";
import { Box, Button, Stack } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import Badge from "@mui/material/Badge";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

import { useDispatch, useSelector } from "react-redux";
import { cacheProductsForQuery, setProducts } from "../productsPage/slice";
import { AppDispatch, RootState } from "../../store";
import { Product, ProductInquiry } from "../../../lib/types/product";
import ProductService from "../../services/Product.Service";
import CouponService from "../../services/Coupon.Service";
import {
  getProductPriceUnitLabel,
  getProductQuantityStep,
  ProductStatus,
  ProductType,
  ProductUnit,
} from "../../../lib/enums/product.enum";
import { serverApi } from "../../../lib/config";
import { useHistory, useLocation } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberType } from "../../../lib/enums/member.enum";
import { getProductCoupon } from "../../../lib/utils/productCoupon";
import { ProductCouponBadge, ProductCouponPricing } from "../../components/ProductCouponDisplay";

interface ProductsProps {
  onAdd: (item: CartItem) => void;
  storeId?: string;
  couponMode?: boolean;
  couponId?: string;
}

export default function ProductCatalog({ onAdd, storeId, couponMode = false, couponId }: ProductsProps) {
  const { authMember } = useGlobals();
  const canAddToBasket = authMember?.memberType !== MemberType.SHOP;
  const dispatch = useDispatch<AppDispatch>();
  const history = useHistory();
  const location = useLocation();
  const searchFromUrl = new URLSearchParams(location.search).get("search") ?? "";
  const [productSearch, setProductSearch] = useState<ProductInquiry>(() => ({
    page: 1,
    limit: 8,
    order: "createdAt",
    search: searchFromUrl,
  }));
  const [searchText, setSearchText] = useState<string>(searchFromUrl);
  const [productsLoading, setProductsLoading] = useState<boolean>(false);
  const [productsError, setProductsError] = useState<boolean>(false);
  const productQueryKey = JSON.stringify({
    couponId: couponId ?? null,
    storeId: storeId ?? null,
    page: productSearch.page,
    limit: productSearch.limit,
    order: productSearch.order,
    productType: productSearch.productType ?? null,
    search: productSearch.search ?? "",
  });
  const cachedProducts = useSelector(
    (state: RootState) => state.productsPage.productsByQuery[productQueryKey],
  );
  const queryProducts = cachedProducts ?? [];
  const visibleProducts = queryProducts;

  useEffect(() => {
    setSearchText(searchFromUrl);
    setProductSearch((current) =>
      current.search === searchFromUrl
        ? current
        : { ...current, page: 1, productType: undefined, search: searchFromUrl }
    );
  }, [searchFromUrl]);

  useEffect(() => {
    if (cachedProducts) {
      dispatch(setProducts(cachedProducts));
      setProductsLoading(false);
      setProductsError(false);
      return;
    }

    let isMounted = true;
    setProductsLoading(true);
    setProductsError(false);
    (couponId
      ? new CouponService().getCouponProducts(couponId, productSearch)
      : new ProductService().getProducts({ ...productSearch, storeId }))
      .then((data) => {
        if (isMounted) {
          dispatch(cacheProductsForQuery({ key: productQueryKey, products: data }));
        }
      })
      .catch((err) => {
        console.error("Could not load products:", err);
        if (isMounted) setProductsError(true);
      })
      .finally(() => {
        if (isMounted) setProductsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [cachedProducts, couponId, dispatch, productQueryKey, productSearch, storeId]);

  useEffect(() => {
    if (searchText === "") {
      setProductSearch((current) =>
        current.search ? { ...current, page: 1, search: "" } : current
      );
    }
  }, [searchText]);

  //  handlers
  const searchTypeHandler = (type?: ProductType) => {
    setProductSearch((current) => ({
      ...current,
      page: 1,
      productType: type,
    }));
  };

  const searchOrderHandler = (order: ProductInquiry["order"]) => {
    setProductSearch((current) => ({
      ...current,
      page: 1,
      order,
    }));
  };

  const searchProductHandler = () => {
    setProductSearch((current) => ({
      ...current,
      page: 1,
      search: searchText.trim(),
    }));
  };

  const paginationHandler = (_event: ChangeEvent<unknown>, value: number) => {
    setProductSearch((current) => ({ ...current, page: value }));
  };

  const chooseDishHandler = (id: string) => {
    history.push(`/products/${id}`)
  }

  return (
        <div className={`products-layout${couponMode ? " coupon-products-layout" : ""}`}>
          {!couponMode && (
            <aside className="products-filter-panel" aria-label="Product filters">
            <section className="products-filter-group">
              <h2>Search</h2>
              <div className="products-search">
                <input
                  type="search"
                  name="productSearch"
                  aria-label="Search products"
                  placeholder="Search fresh produce"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") searchProductHandler();
                  }}
                />
                <Button
                  className="products-search-button"
                  variant="contained"
                  aria-label="Search"
                  onClick={searchProductHandler}
                >
                  <SearchIcon />
                </Button>
              </div>
            </section>

            <section className="products-filter-group">
              <h2>Sort by</h2>
              <div className="products-sort-options">
                <Button
                  variant="contained"
                  color={productSearch.order === "createdAt" ? "primary" : "secondary"}
                  onClick={() => searchOrderHandler("createdAt")}
                >
                  New
                </Button>
                <Button
                  variant="contained"
                  color={productSearch.order === "productPrice" ? "primary" : "secondary"}
                  onClick={() => searchOrderHandler("productPrice")}
                >
                  Price
                </Button>
                <Button
                  variant="contained"
                  color={productSearch.order === "productViews" ? "primary" : "secondary"}
                  onClick={() => searchOrderHandler("productViews")}
                >
                  Views
                </Button>
              </div>
            </section>

            {storeId && (
              <Button
                className="all-stores-button see-all-products-button"
                variant="outlined"
                onClick={() => history.push("/products")}
              >
                See all products
              </Button>
            )}

            {!storeId && (
              <section className="products-filter-group">
                <h2>Categories</h2>
                <div className="products-category-options">
                  <Button variant="contained" color={!productSearch.productType ? "primary" : "secondary"} onClick={() => searchTypeHandler()}>
                    All products
                  </Button>
                  <Button variant="contained" color={productSearch.productType === ProductType.VEGETABLE ? "primary" : "secondary"} onClick={() => searchTypeHandler(ProductType.VEGETABLE)}>
                    Vegetables
                  </Button>
                  <Button variant="contained" color={productSearch.productType === ProductType.FRUIT ? "primary" : "secondary"} onClick={() => searchTypeHandler(ProductType.FRUIT)}>
                    Fruits
                  </Button>
                  <Button variant="contained" color={productSearch.productType === ProductType.MEAT ? "primary" : "secondary"} onClick={() => searchTypeHandler(ProductType.MEAT)}>
                    Meat
                  </Button>
                  <Button variant="contained" color={productSearch.productType === ProductType.DAIRY ? "primary" : "secondary"} onClick={() => searchTypeHandler(ProductType.DAIRY)}>
                    Dairy
                  </Button>
                  <Button variant="contained" color={productSearch.productType === ProductType.BREAD ? "primary" : "secondary"} onClick={() => searchTypeHandler(ProductType.BREAD)}>
                    Bread
                  </Button>
                </div>
              </section>
            )}
            </aside>
          )}

          <main className={`products-results${couponMode ? " coupon-products-results" : ""}`}>
            {couponMode && (
              <div className="coupon-catalog-toolbar">
                <div className="products-search">
                  <input
                    type="search"
                    name="couponProductSearch"
                    aria-label="Search store products"
                    placeholder="Search products"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") searchProductHandler();
                    }}
                  />
                  <Button
                    className="products-search-button"
                    variant="contained"
                    aria-label="Search products"
                    onClick={searchProductHandler}
                  >
                    <SearchIcon />
                  </Button>
                </div>
                <div className="products-sort-options" role="group" aria-label="Sort products">
                  <Button
                    variant="contained"
                    color={productSearch.order === "createdAt" ? "primary" : "secondary"}
                    onClick={() => searchOrderHandler("createdAt")}
                  >
                    New
                  </Button>
                  <Button
                    variant="contained"
                    color={productSearch.order === "productPrice" ? "primary" : "secondary"}
                    onClick={() => searchOrderHandler("productPrice")}
                  >
                    Price
                  </Button>
                  <Button
                    variant="contained"
                    color={productSearch.order === "productViews" ? "primary" : "secondary"}
                    onClick={() => searchOrderHandler("productViews")}
                  >
                    Views
                  </Button>
                </div>
              </div>
            )}
            <Stack className="product-wrapper">
              {productsLoading && queryProducts.length === 0 ? (
                <Box className="no-data">Loading products...</Box>
              ) : productsError && queryProducts.length === 0 ? (
                <Box className="no-data">
                  {couponId
                    ? "This coupon is unavailable or its products could not be loaded. Please try again."
                    : "Could not load products. Please try again."}
                </Box>
              ) : visibleProducts.length !== 0 ? (
                visibleProducts.map((product: Product) => {
                  const imagePath = product.productImages[0]
                    ? `${serverApi}/${product.productImages[0]}`
                    : undefined;
                  const quantityStep = getProductQuantityStep(product.productUnit);
                  const coupon = getProductCoupon(product.couponId);
                  const canAddProduct = product.productLeftCount >= quantityStep &&
                    product.productStatus !== ProductStatus.SOLD_OUT;

                  return (
                    <Stack
                      key={product._id}
                      className="product-card"
                      onClick={() => chooseDishHandler(product._id)}
                    >
                      <Stack
                        className="product-img"
                        sx={imagePath ? { backgroundImage: `url(${imagePath})` } : undefined}
                      >
                        {coupon && <ProductCouponBadge coupon={coupon} />}
                        {canAddToBasket && (
                          <Button
                            className="shop-btn"
                            aria-label={
                              product.productUnit === ProductUnit.GRAM
                                ? `Add 100 grams of ${product.productName} to cart`
                                : `Add ${product.productName} to cart`
                            }
                            disabled={!canAddProduct}
                            onClick={(e) => {
                              onAdd({
                                _id: product._id,
                                quantity: quantityStep,
                                name: product.productName,
                                price: product.productPrice,
                                image: product.productImages[0] ?? "",
                                productUnit: product.productUnit,
                                storeId: product.storeId,
                                couponCode: coupon?.couponCode,
                                couponDetails: coupon ?? undefined,
                              });
                              e.stopPropagation();
                            }}
                          >
                            <ShoppingCartIcon aria-hidden="true" />
                          </Button>
                        )}
                        <Button className="view-btn" sx={{ right: "36px" }} aria-label={`${product.productViews} product views`}>
                          <Badge badgeContent={product.productViews} color="secondary">
                            <RemoveRedEyeIcon
                              sx={{
                                color: product.productViews === 0 ? "gray" : "white",
                              }}
                            />
                          </Badge>
                        </Button>
                      </Stack>
                      <Box className="product-card-info">
                        <span className="product-title">{product.productName}</span>
                        <p className="product-card-description">
                          {product.productDesc || "No description available."}
                        </p>
                        <div className="product-price">
                          <ProductCouponPricing
                            price={product.productPrice}
                            coupon={coupon}
                            unitLabel={`per ${getProductPriceUnitLabel(product.productUnit)}`}
                          />
                        </div>
                      </Box>
                    </Stack>
                  );
                })
              ) : (
                <Box className="no-data">{couponId ? "No eligible products are available for this coupon." : "Products are not available!"}</Box>
              )}
            </Stack>

            <Stack className="pagination-section">
              <Pagination
                count={queryProducts.length >= productSearch.limit
                  ? productSearch.page + 1
                  : productSearch.page}
                page={productSearch.page}
                renderItem={(item) => (
                  <PaginationItem
                    components={{
                      previous: ArrowBackIcon,
                      next: ArrowForwardIcon,
                    }}
                    {...item}
                    color="secondary"
                  />
                )}
                onChange={paginationHandler}
              />
            </Stack>
          </main>
        </div>
  );
}
