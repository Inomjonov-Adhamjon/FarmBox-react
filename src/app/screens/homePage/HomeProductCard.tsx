import React from "react";
import AspectRatio from "@mui/joy/AspectRatio";
import Button from "@mui/joy/Button";
import Card from "@mui/joy/Card";
import CardContent from "@mui/joy/CardContent";
import CardOverflow from "@mui/joy/CardOverflow";
import Link from "@mui/joy/Link";
import Typography from "@mui/joy/Typography";
import { Box } from "@mui/material";
import ImageNotSupportedOutlinedIcon from "@mui/icons-material/ImageNotSupportedOutlined";
import { Link as RouterLink, useHistory } from "react-router-dom";
import { MemberType } from "../../../lib/enums/member.enum";
import {
    getProductPriceUnitLabel,
    getProductQuantityStep,
    ProductStatus,
    ProductUnit,
} from "../../../lib/enums/product.enum";
import { serverApi } from "../../../lib/config";
import { CartItem } from "../../../lib/types/search";
import { Product } from "../../../lib/types/product";
import { useGlobals } from "../../hooks/useGlobals";
import { getProductCoupon } from "../../../lib/utils/productCoupon";
import { ProductCouponBadge, ProductCouponPricing } from "../../components/ProductCouponDisplay";

interface HomeProductCardProps {
    product: Product;
    onAdd: (item: CartItem) => void;
    badge: "bestseller" | "new";
}

export default function HomeProductCard({ product, onAdd, badge }: HomeProductCardProps) {
    const { authMember } = useGlobals();
    const canAddToBasket = authMember?.memberType !== MemberType.SHOP;
    const history = useHistory();
    const [imageFailed, setImageFailed] = React.useState(false);
    const imageName = product.productImages[0];
    const imagePath = imageName ? `${serverApi}/${imageName}` : undefined;
    const quantityStep = getProductQuantityStep(product.productUnit);
    const isAvailable =
        product.productLeftCount >= quantityStep &&
        product.productStatus !== ProductStatus.SOLD_OUT;
    const category = product.productType.toLowerCase();
    const coupon = getProductCoupon(product.couponId);
    const addToCartLabel = product.productUnit === ProductUnit.GRAM ? "Add 100 g to cart" : "Add to cart";

    return (
        <Card
            className={`home-product-card${coupon ? " home-product-card-has-coupon" : ""}`}
            variant="outlined"
            onClick={() => history.push(`/products/${product._id}`)}
        >
            <CardOverflow className="home-product-image">
                {imagePath && !imageFailed ? (
                    <AspectRatio ratio="4/3">
                        <img
                            src={imagePath}
                            alt={product.productName}
                            loading="lazy"
                            onError={() => setImageFailed(true)}
                        />
                    </AspectRatio>
                ) : (
                    <Box className="home-product-placeholder" role="img" aria-label={product.productName}>
                        <ImageNotSupportedOutlinedIcon aria-hidden="true" />
                    </Box>
                )}
                <Box className={`home-product-badge home-product-badge-${badge}`}>
                    {badge === "new" ? "New" : "Bestseller"}
                </Box>
                {coupon && <ProductCouponBadge coupon={coupon} />}
            </CardOverflow>
            <CardContent className="home-product-content">
                <Typography level="body-xs" textColor="neutral.500">
                    {category}
                </Typography>
                <Link
                    component={RouterLink}
                    to={`/products/${product._id}`}
                    className="home-product-name"
                    color="neutral"
                    textColor="text.primary"
                    onClick={(event) => event.stopPropagation()}
                    sx={{ fontWeight: 600, fontSize: "17px" }}
                >
                    {product.productName}
                </Link>
                <ProductCouponPricing
                    price={product.productPrice}
                    coupon={coupon}
                    unitLabel={`per ${getProductPriceUnitLabel(product.productUnit)}`}
                    className="home-product-coupon-pricing"
                />
                <Typography level="body-sm">
                    {isAvailable ? (
                        <>Only <b>{product.productLeftCount}</b> left in stock!</>
                    ) : (
                        "Out of stock"
                    )}
                </Typography>
            </CardContent>
            {canAddToBasket && (
                <Box className="home-product-actions">
                    <Button
                        className="home-product-add-button"
                        variant="solid"
                        size="lg"
                        fullWidth
                        disabled={!isAvailable}
                        onClick={(event) => {
                            event.stopPropagation();
                            onAdd({
                                _id: product._id,
                                quantity: quantityStep,
                                name: product.productName,
                                price: product.productPrice,
                                image: imageName || "",
                                productUnit: product.productUnit,
                                storeId: product.storeId,
                                couponCode: coupon?.couponCode,
                                couponDetails: coupon ?? undefined,
                            });
                        }}
                    >
                        {isAvailable ? addToCartLabel : "Sold out"}
                    </Button>
                </Box>
            )}
        </Card>
    );
}
