import { useEffect, useState } from "react";
import { Box, Button, Container } from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { Link as RouterLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { profileImageUrl } from "../../../lib/config";
import { Store } from "../../../lib/types/member";
import MemberService from "../../services/Member.Service";
import { AppDispatch } from "../../store";
import { selectRankedStores, selectStoresLoaded } from "../storesPage/selector";
import { setStores } from "../storesPage/slice";
import { CartItem } from "../../../lib/types/search";
import ProductCatalog from "../couponPage/ProductCatalog";

interface ProductsProps {
    onAdd: (item: CartItem) => void;
}

export default function Products({ onAdd }: ProductsProps) {
    const dispatch = useDispatch<AppDispatch>();
    const rankedStores = useSelector(selectRankedStores);
    const storesLoaded = useSelector(selectStoresLoaded);
    const [storesError, setStoresError] = useState(false);

    useEffect(() => {
        if (storesLoaded) return;

        let isMounted = true;
        setStoresError(false);
        new MemberService()
            .getStores()
            .then((stores: Store[]) => {
                if (isMounted) dispatch(setStores(stores));
            })
            .catch((error) => {
                console.error("Could not load stores:", error);
                if (isMounted) setStoresError(true);
            });

        return () => {
            isMounted = false;
        };
    }, [dispatch, storesLoaded]);

    return (
        <div className="products">
            <Container className="products-container">
                <div className="products-page-heading">
                    <div>
                        <p className="products-eyebrow">Fresh from the farm</p>
                        <h1>All Products</h1>
                    </div>
                </div>
                <ProductCatalog onAdd={onAdd} />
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
                                    to={`/products/store/${encodeURIComponent(partner._id)}`}
                                    aria-label={`View products from ${partner.storeName}`}
                                >
                                    <img
                                        src={
                                            partner.storeImage
                                                ? profileImageUrl(partner.storeImage)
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
