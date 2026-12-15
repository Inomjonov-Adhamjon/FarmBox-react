import { Box, Container, Stack } from "@mui/material";
import Button from "@mui/joy/Button";
import Card from "@mui/joy/Card";
import CardContent from "@mui/joy/CardContent";
import CardOverflow from "@mui/joy/CardOverflow";
import AspectRatio from "@mui/joy/AspectRatio";
import Typography from "@mui/joy/Typography";
import { CssVarsProvider } from "@mui/joy/styles";

import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { Link as RouterLink, useHistory } from "react-router-dom";
import { retrieveTopStores } from "./selector";
import { profileImageUrl } from "../../../lib/config";

/**  Redux Slice and Selector**/
const topStoresRetriever = createSelector(
    retrieveTopStores,
    (topStores) => ({ topStores })
);
export default function TopStores() {
    const { topStores } = useSelector(topStoresRetriever);
    const history = useHistory();

    return (
        <div className="top-stores-frame">
            <Container>
                <Stack className="home-product-section">
                    <Box className="home-product-section-title">Our Growing Stores</Box>
                    <Box component="p" className="home-product-section-description">
                        Discover local growers and trusted sellers bringing fresh products straight to your table.
                    </Box>
                    <Box className="home-product-section-underline" aria-hidden="true" />
                    <CssVarsProvider>
                        <Box className="home-product-grid">
                            {topStores.length !== 0 ? (
                                topStores.map((store, index) => {
                                    const imagePath = store.storeImage
                                        ? profileImageUrl(store.storeImage)
                                        : "/images/store-default.jpg";
                                    return (
                                        <Card
                                            key={store._id}
                                            variant="outlined"
                                            className="home-product-card"
                                            onClick={() => history.push("/stores")}
                                        >
                                            <CardOverflow className="home-product-image">
                                                <AspectRatio ratio="4/3">
                                                    <img src={imagePath} alt={store.storeName} />
                                                </AspectRatio>
                                            </CardOverflow>
                                            <CardContent className="home-product-content">
                                                <Typography level="body-xs" textColor="neutral.500">
                                                    Rank #{index + 1}
                                                </Typography>
                                                <Typography level="title-md" className="home-store-name">
                                                    {store.storeName}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    );
                                })
                            ) : (
                                <Box className="no-data">No Top Stores!</Box>
                            )}
                        </Box>
                        <Button
                            component={RouterLink}
                            to="/stores"
                            className="home-product-see-all-button"
                            variant="outlined"
                            color="success"
                            size="lg"
                        >
                            See all Stores
                        </Button>
                    </CssVarsProvider>
                </Stack>
            </Container>
        </div>
    );
}
