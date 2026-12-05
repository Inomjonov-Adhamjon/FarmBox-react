import React, { ChangeEvent, useEffect, useState } from "react";
import { Box, Button, Card, CardContent, CardMedia, Container, Stack, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import Badge from "@mui/material/Badge";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

import { useDispatch, useSelector } from "react-redux";
import { cacheProductsForQuery, setProducts } from "./slice";
import { AppDispatch, RootState } from "../../store";
import { Product, ProductInquiry } from "../../../lib/types/product";
import ProductService from "../../services/Product.Service";
import MemberService from "../../services/Member.Service";
import {
  getProductPriceUnitLabel,
  getProductQuantityStep,
  ProductStatus,
  ProductType,
  ProductUnit,
} from "../../../lib/enums/product.enum";
import { serverApi } from "../../../lib/config";
import { Link as RouterLink, useHistory, useLocation } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberType } from "../../../lib/enums/member.enum";
import { selectRankedStores, selectStores, selectStoresLoaded } from "../storesPage/selector";
import { setStores } from "../storesPage/slice";

interface ProductsProps {
  onAdd: (item: CartItem) => void
}

export default function Products(props: ProductsProps) {
  const { onAdd } = props
  const { authMember } = useGlobals();
  const canAddToBasket = authMember?.memberType !== MemberType.SHOP;
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const history = useHistory();
  const [productSearch, setProductSearch] = useState<ProductInquiry>(() => ({
    page: 1,
    limit: 8,
    order: "createdAt",
    search: "",
    storeId: new URLSearchParams(location.search).get("storeId") || undefined,
  }));
  const [searchText, setSearchText] = useState<string>("");
  const [productsLoading, setProductsLoading] = useState<boolean>(false);
  const [productsError, setProductsError] = useState<boolean>(false);
  const [storesError, setStoresError] = useState<boolean>(false);
  const stores = useSelector(selectStores);
  const rankedStores = useSelector(selectRankedStores);
  const storesLoaded = useSelector(selectStoresLoaded);
  const store = stores.find((candidate) => candidate._id === productSearch.storeId);
  const storeRankIndex = rankedStores.findIndex(
    (candidate) => candidate._id === productSearch.storeId,
  );
  const productQueryKey = JSON.stringify({
    storeId: productSearch.storeId ?? null,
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

  useEffect(() => {
    const storeId = new URLSearchParams(location.search).get("storeId") || undefined;
    setProductSearch((current) =>
      current.storeId === storeId
        ? current
        : { ...current, page: 1, storeId, productType: undefined }
    );
  }, [location.search]);

  useEffect(() => {
    if (storesLoaded) return;
    let isMounted = true;
    setStoresError(false);
    new MemberService().getStores()
      .then((data) => {
        if (isMounted) dispatch(setStores(data));
      })
      .catch((err) => {
        console.error("Could not load stores:", err);
        if (isMounted) setStoresError(true);
      });

    return () => {
      isMounted = false;
    };
  }, [dispatch, productSearch.storeId, storesLoaded]);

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
    new ProductService()
      .getProducts(productSearch)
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
  }, [cachedProducts, dispatch, productQueryKey, productSearch]);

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
    <div className="products">
      <Container className="products-container">
        <div className="products-page-heading">
          <div>
            <p className="products-eyebrow">Fresh from the farm</p>
            <h1>{productSearch.storeId ? "Products from this store" : "All Products"}</h1>
          </div>
        </div>

        {productSearch.storeId && store && (
          <Card className="selected-store-card">
            <Box className="selected-store-action">
              <CardMedia
                component="img"
                image={store.storeImage ? `${serverApi}/${store.storeImage}` : "/images/store-default.jpg"}
                alt={store.storeName}
                className="selected-store-image"
              />
              <CardContent className="selected-store-content">
                <div className="selected-store-topline">
                  <span className="selected-store-type">
                    {store.storeType.replace("_STORE", "").toLowerCase()} store
                  </span>
                  <span className="selected-store-rank">
                    <EmojiEventsOutlinedIcon aria-hidden="true" />
                    Rank {storeRankIndex >= 0 ? `#${storeRankIndex + 1}` : "Unavailable"}
                  </span>
                </div>
                <Typography variant="h3" component="h2" className="selected-store-name">
                  {store.storeName}
                </Typography>
                <div className="selected-store-details">
                  {store.storeAddress && (
                    <Typography color="text.secondary" className="selected-store-detail">
                      <LocationOnOutlinedIcon aria-hidden="true" />
                      {store.storeAddress}
                    </Typography>
                  )}
                  <Typography color="text.secondary" className="selected-store-detail">
                    <PhoneOutlinedIcon aria-hidden="true" />
                    Phone: {store.storePhone}
                  </Typography>
                </div>
                {store.storeDesc && (
                  <Typography color="text.secondary" className="selected-store-description">
                    {store.storeDesc}
                  </Typography>
                )}
              </CardContent>
            </Box>
          </Card>
        )}

        <div className="products-layout">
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

            {productSearch.storeId && (
              <Button
                className="all-stores-button see-all-products-button"
                variant="outlined"
                onClick={() => history.push("/products")}
              >
                See all products
              </Button>
            )}

            {!productSearch.storeId && (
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

          <main className="products-results">
            <Stack className="product-wrapper">
              {productsLoading && queryProducts.length === 0 ? (
                <Box className="no-data">Loading products...</Box>
              ) : productsError && queryProducts.length === 0 ? (
                <Box className="no-data">Could not load products. Please try again.</Box>
              ) : queryProducts.length !== 0 ? (
                queryProducts.map((product: Product) => {
                  const imagePath = `${serverApi}/${product.productImages[0]}`;
                  const quantityStep = getProductQuantityStep(product.productUnit);
                  const canAddProduct = product.productLeftCount >= quantityStep &&
                    product.productStatus !== ProductStatus.SOLD_OUT;

                  return (
                    <Stack
                      key={product._id}
                      className="product-card"
                      onClick={() => chooseDishHandler(product._id)}
                    >
                      <Stack className="product-img" sx={{ backgroundImage: `url(${imagePath})` }}>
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
                                image: product.productImages[0],
                                productUnit: product.productUnit,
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
                          <span className="product-price-value">
                            <MonetizationOnIcon />
                            {product.productPrice}
                          </span>
                          <span className="product-unit">
                            per {getProductPriceUnitLabel(product.productUnit)}
                          </span>
                        </div>
                      </Box>
                    </Stack>
                  );
                })
              ) : (
                <Box className="no-data">Products are not available!</Box>
              )}
            </Stack>

            <Stack className="pagination-section">
              <Pagination
                count={queryProducts.length !== 0 ? productSearch.page + 1 : productSearch.page}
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
      </Container>

      <section className="partners-section">
        <Container className="partners-container">
          <p className="partners-eyebrow">Supporting our local community</p>
          <h2>Our Partners</h2>
          <div className="partners-grid">
            {!storesLoaded && !storesError ? (
              <Box className="partners-message">Loading partners...</Box>
            ) : storesError ? (
              <Box className="partners-message">Could not load partner stores.</Box>
            ) : rankedStores.length === 0 ? (
              <Box className="partners-message">No partner stores are available.</Box>
            ) : (
              rankedStores.slice(0, 4).map((partner) => (
                <RouterLink
                  key={partner._id}
                  className="partner-card"
                  to={`/products?storeId=${encodeURIComponent(partner._id)}`}
                  aria-label={`View products from ${partner.storeName}`}
                >
                  <img
                    src={
                      partner.storeImage
                        ? `${serverApi}/${partner.storeImage}`
                        : "/images/store-default.jpg"
                    }
                    alt={partner.storeName}
                  />
                  <span className="partner-card-name">{partner.storeName}</span>
                </RouterLink>
              ))
            )}
          </div>
          <Button
            component={RouterLink}
            to="/stores"
            className="all-stores-button partners-see-all-button"
            variant="outlined"
          >
            See all stores
          </Button>
        </Container>
      </section>

      <section className="location-section" aria-label="FarmBox map">
        <Container className="location-container">
          <div className="location-heading">
            <p className="location-eyebrow">Explore our neighborhood</p>
            <h2>Find us in the heart of Busan</h2>
          </div>
          <div className="location-card">
            <div className="location-details">
              <LocationOnOutlinedIcon aria-hidden="true" />
              <div>
                <strong>Seomyeon Station</strong>
                <span>Busan, South Korea</span>
              </div>
            </div>
            <iframe
              src="https://maps.google.com/maps?q=Seomyeon%20Station%2C%20Busan&t=&z=14&output=embed"
              title="Map of Seomyeon Station, Busan"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Container>
      </section>
    </div>
  );
}
