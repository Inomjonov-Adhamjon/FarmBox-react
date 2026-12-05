import React from "react";
import Button from "@mui/joy/Button";
import { CssVarsProvider } from "@mui/joy/styles";
import { Box, Container, Stack } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { Link as RouterLink } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import HomeProductCard from "./HomeProductCard";
import { retrieveNewProducts } from "./selector";

const newProductsRetriever = createSelector(
    retrieveNewProducts,
    (newProducts) => ({ newProducts })
);

interface NewProductsProps {
    onAdd: (item: CartItem) => void;
}

export default function NewProducts({ onAdd }: NewProductsProps) {
    const { newProducts } = useSelector(newProductsRetriever);

    return (
        <div className="new-products-frame">
            <Container>
                <Stack className="home-product-section">
                    <Box className="category-title home-product-section-title">What’s best this week</Box>
                    <Box component="p" className="home-product-section-description">
                        These are the four freshly picked products we’re most excited about this week.
                    </Box>
                    <Box className="home-product-section-underline" aria-hidden="true" />
                    <CssVarsProvider>
                        <Box className="home-product-grid">
                            {newProducts.length > 0 ? (
                                newProducts.map((product) => (
                                    <HomeProductCard
                                        key={product._id}
                                        product={product}
                                        onAdd={onAdd}
                                        badge="new"
                                    />
                                ))
                            ) : (
                                <Box className="no-data">Fresh product picks are not available!</Box>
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
