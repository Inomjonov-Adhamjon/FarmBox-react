import React from "react";
import Button from "@mui/joy/Button";
import { CssVarsProvider } from "@mui/joy/styles";
import { Box, Container, Stack } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { Link as RouterLink } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import HomeProductCard from "./HomeProductCard";
import { retrievePopularProducts } from "./selector";

const popularProductsRetriever = createSelector(
    retrievePopularProducts,
    (popularProducts) => ({ popularProducts })
);

interface PopularProductsProps {
    onAdd: (item: CartItem) => void;
}

export default function PopularProducts({ onAdd }: PopularProductsProps) {
    const { popularProducts } = useSelector(popularProductsRetriever);

    return (
        <div className="popular-products-frame">
            <Container>
                <Stack className="home-product-section">
                    <Box className="category-title home-product-section-title">Our Most Loved Products</Box>
                    <Box component="p" className="home-product-section-description">
                        Discover the fresh picks our customers love most
                    </Box>
                    <Box className="home-product-section-underline" aria-hidden="true" />
                    <CssVarsProvider>
                        <Box className="home-product-grid">
                            {popularProducts.length > 0 ? (
                                popularProducts.map((product) => (
                                    <HomeProductCard
                                        key={product._id}
                                        product={product}
                                        onAdd={onAdd}
                                        badge="bestseller"
                                    />
                                ))
                            ) : (
                                <Box className="no-data">Popular products are not available!</Box>
                            )}
                        </Box>
                        <Button
                            component={RouterLink}
                            to="/products"
                            className="home-product-see-all-button"
                            variant="outlined"
                            color="success"
                            size="lg"
                        >
                            See all Products
                        </Button>
                    </CssVarsProvider>
                </Stack>
            </Container>
        </div>
    );
}
