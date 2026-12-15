import { useEffect, useState } from "react";
import {
    Box,
    Card,
    CardContent,
    CardMedia,
    Container,
    Typography,
} from "@mui/material";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import { useDispatch, useSelector } from "react-redux";
import { profileImageUrl } from "../../../lib/config";
import { Store } from "../../../lib/types/member";
import { CartItem } from "../../../lib/types/search";
import MemberService from "../../services/Member.Service";
import { AppDispatch } from "../../store";
import { selectRankedStores, selectStores, selectStoresLoaded } from "../storesPage/selector";
import { setStores } from "../storesPage/slice";
import ProductCatalog from "../couponPage/ProductCatalog";

interface StoreProductsProps {
    storeId: string;
    onAdd: (item: CartItem) => void;
    couponMode?: boolean;
    couponId?: string;
}

export default function StoreProducts({ storeId, onAdd, couponMode = false, couponId }: StoreProductsProps) {
    const dispatch = useDispatch<AppDispatch>();
    const stores = useSelector(selectStores);
    const rankedStores = useSelector(selectRankedStores);
    const storesLoaded = useSelector(selectStoresLoaded);
    const [storesError, setStoresError] = useState(false);
    const store = stores.find((candidate) => candidate._id === storeId);
    const storeRankIndex = rankedStores.findIndex((candidate) => candidate._id === storeId);

    useEffect(() => {
        if (couponMode || storesLoaded) return;

        let isMounted = true;
        setStoresError(false);
        new MemberService()
            .getStores()
            .then((data: Store[]) => {
                if (isMounted) dispatch(setStores(data));
            })
            .catch((error) => {
                console.error("Could not load stores:", error);
                if (isMounted) setStoresError(true);
            });

        return () => {
            isMounted = false;
        };
    }, [couponMode, dispatch, storesLoaded]);

    return (
        <div className="products">
            <Container className={`products-container${couponMode ? " coupon-products-container" : ""}`}>
                {!couponMode && (
                    <div className="products-page-heading">
                        <div>
                            <p className="products-eyebrow">Fresh from the farm</p>
                            <h1>Products from this store</h1>
                        </div>
                    </div>
                )}

                {!couponMode && storesError ? (
                    <Box className="no-data" role="alert">
                        Could not load store details. Please try again later.
                    </Box>
                ) : !couponMode && !storesLoaded ? (
                    <Box className="no-data" role="status">Loading store details...</Box>
                ) : !couponMode && !store ? (
                    <Box className="no-data" role="alert">This store could not be found.</Box>
                ) : (
                    <>
                        <div className="store-product-layout">
                            {!couponMode && store && <Card className="selected-store-card">
                                <Box className="selected-store-action">
                                    <CardMedia
                                        component="img"
                                        image={store.storeImage
                                            ? profileImageUrl(store.storeImage)
                                            : "/images/store-default.jpg"}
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
                                                Rank {storeRankIndex >= 0
                                                    ? `#${storeRankIndex + 1}`
                                                    : "Unavailable"}
                                            </span>
                                        </div>
                                        <Typography
                                            variant="h3"
                                            component="h2"
                                            className="selected-store-name"
                                        >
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
                                                {store.storePhone}
                                            </Typography>
                                        </div>
                                        {store.storeDesc && (
                                            <Typography color="text.secondary" className="selected-store-description">
                                                {store.storeDesc}
                                            </Typography>
                                        )}
                                    </CardContent>
                                </Box>
                            </Card>}
                        <ProductCatalog key={storeId} storeId={storeId} onAdd={onAdd} couponMode={couponMode} couponId={couponId} />
                        </div>
                    </>
                )}
            </Container>
        </div>
    );
}
