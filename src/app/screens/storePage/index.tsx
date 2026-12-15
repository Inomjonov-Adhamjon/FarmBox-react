import { Box, Button, Container, Stack } from "@mui/material";
import { useState } from "react";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberType } from "../../../lib/enums/member.enum";
import "../../../css/userPage.css";
import "../../../css/storePage.css";
import MemberProfileCard from "../userPage/MemberProfileCard";
import StoreOrders from "./StoreOrders";
import StoreProducts from "./StoreProducts";
import StoreSettings from "./StoreSettings";
import StoreCoupons from "./StoreCoupons";

type StorePageSection = "my-page" | "products" | "orders" | "coupons";

const storePages: { id: StorePageSection; label: string }[] = [
    { id: "my-page", label: "My Page" },
    { id: "products", label: "Products" },
    { id: "orders", label: "Orders" },
    { id: "coupons", label: "Coupons" },
];

export default function StorePage() {
    const { authMember } = useGlobals();
    const [activeStorePage, setActiveStorePage] = useState<StorePageSection>("my-page");
    const isProductsPage = activeStorePage === "products";
    const isOrdersPage = activeStorePage === "orders";
    const isCouponsPage = activeStorePage === "coupons";

    if (authMember?.memberType !== MemberType.SHOP) return null;

    return (
        <div
            className={`user-page store-user-page ${
                isProductsPage ? "store-products-active" : ""
            } ${isOrdersPage ? "store-orders-active" : ""} ${
                isCouponsPage ? "store-coupons-active" : ""
            }`}
        >
            <Container maxWidth={false} className="store-page-container">
                <Stack className="my-page-frame store-control-panel">
                    <Stack component="nav" className="store-control-nav" aria-label="Store control panel">
                        <Box className="store-control-title">Control Panel</Box>
                        {storePages.map((page) => (
                            <Button
                                key={page.id}
                                className={activeStorePage === page.id ? "store-control-link selected" : "store-control-link"}
                                onClick={() => setActiveStorePage(page.id)}
                                aria-current={activeStorePage === page.id ? "page" : undefined}
                            >
                                {page.label}
                            </Button>
                        ))}
                    </Stack>
                    <Stack className="my-page-left">
                        <Box display="flex" flexDirection="column">
                            <Box className="menu-name">
                                {storePages.find((page) => page.id === activeStorePage)?.label}
                            </Box>
                            <Box className="menu-content">
                                {activeStorePage === "my-page" ? (
                                    <StoreSettings />
                                ) : isProductsPage ? (
                                    <StoreProducts />
                                ) : isOrdersPage ? (
                                    <StoreOrders />
                                ) : (
                                    <StoreCoupons />
                                )}
                            </Box>
                        </Box>
                    </Stack>
                    {activeStorePage === "my-page" && (
                        <Stack className="my-page-right">
                            <MemberProfileCard />
                        </Stack>
                    )}
                </Stack>
            </Container>
        </div>
    );
}
