import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import { Box, Card, CardActionArea, CardContent, CardMedia, Chip, Container, Grid, Typography } from "@mui/material";
import { useHistory } from "react-router-dom";
import MemberService from "../../services/Member.Service";
import { profileImageUrl } from "../../../lib/config";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { AppDispatch } from "../../store";
import { setStores } from "./slice";
import { selectRankedStores, selectStoresLoaded } from "./selector";

export default function StoresPage() {
    const dispatch = useDispatch<AppDispatch>();
    const rankedStores = useSelector(selectRankedStores);
    const storesLoaded = useSelector(selectStoresLoaded);
    const [loading, setLoading] = useState<boolean>(!storesLoaded);
    const [loadError, setLoadError] = useState<boolean>(false);
    const history = useHistory();

    useEffect(() => {
        if (storesLoaded) {
            setLoading(false);
            return;
        }

        let isMounted = true;

        new MemberService()
            .getStores()
            .then((data) => {
                if (isMounted) dispatch(setStores(data));
            })
            .catch((err) => {
                console.error("Could not load stores:", err);
                if (isMounted) {
                    setLoadError(true);
                    sweetErrorHandling(err).then();
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [dispatch, storesLoaded]);

    return (
        <Container sx={{ py: 6, minHeight: "60vh" }}>
            <Typography variant="h3" component="h1" sx={{ mb: 4, textAlign: "center" }}>
                Stores
            </Typography>
            {loading ? (
                <Typography textAlign="center">Loading stores...</Typography>
            ) : loadError ? (
                <Typography textAlign="center">Could not load stores.</Typography>
            ) : rankedStores.length === 0 ? (
                <Typography textAlign="center">No stores are available.</Typography>
            ) : (
                <Grid container spacing={3}>
                    {rankedStores.map((store, index) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={store._id} sx={{ display: "flex" }}>
                            <Card
                                sx={{
                                    width: "100%",
                                    maxWidth: 340,
                                    height: "100%",
                                    mx: { xs: "auto", lg: 0 },
                                    overflow: "hidden",
                                    border: "1px solid var(--color-border)",
                                    borderRadius: 3,
                                    boxShadow: "0 6px 22px rgba(var(--color-secondary-rgb), 0.08)",
                                    transition: "transform 160ms ease, box-shadow 160ms ease",
                                    "&:hover": {
                                        transform: "translateY(-4px)",
                                        boxShadow: "0 14px 30px rgba(var(--color-secondary-rgb), 0.15)",
                                    },
                                }}
                            >
                                <CardActionArea
                                    onClick={() => history.push(`/products/store/${encodeURIComponent(store._id)}`)}
                                    sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}
                                >
                                    <Box sx={{ position: "relative" }}>
                                        <CardMedia
                                            component="img"
                                            height="190"
                                            image={store.storeImage ? profileImageUrl(store.storeImage) : "/images/store-default.jpg"}
                                            alt={store.storeName}
                                            sx={{ objectFit: "cover" }}
                                        />
                                        <Chip
                                            icon={<EmojiEventsOutlinedIcon />}
                                            label={`Rank #${index + 1}`}
                                            size="small"
                                            sx={{
                                                position: "absolute",
                                                top: 14,
                                                left: 14,
                                                height: 32,
                                                px: 0.5,
                                                borderRadius: 999,
                                                bgcolor: "var(--color-accent-soft)",
                                                color: "var(--color-accent-dark)",
                                                fontWeight: 700,
                                                "& .MuiChip-icon": { color: "var(--color-accent-dark)" },
                                            }}
                                        />
                                    </Box>
                                    <CardContent
                                        sx={{
                                            width: "100%",
                                            flex: 1,
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "flex-start",
                                            p: 2.5,
                                            "&:last-child": { pb: 2.5 },
                                        }}
                                    >
                                        <Typography
                                            variant="overline"
                                            sx={{
                                                mb: 0.5,
                                                color: "var(--color-primary-green)",
                                                fontWeight: 700,
                                                letterSpacing: 1,
                                                textTransform: "capitalize",
                                            }}
                                        >
                                            {store.storeType.replace("_STORE", "").toLowerCase()} store
                                        </Typography>
                                        <Typography
                                            variant="h5"
                                            component="h2"
                                            sx={{
                                                color: "var(--color-main-text)",
                                                fontSize: 22,
                                                fontWeight: 700,
                                                lineHeight: 1.25,
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {store.storeName}
                                        </Typography>
                                        <Box
                                            sx={{
                                                width: "100%",
                                                mt: "auto",
                                                pt: 2,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                gap: 1,
                                            }}
                                        >
                                            <Typography variant="body2" color="text.secondary">
                                                Community points
                                            </Typography>
                                            <Chip
                                                label={store.storePoints ?? 0}
                                                size="small"
                                                sx={{
                                                    bgcolor: "var(--color-success-soft)",
                                                    color: "var(--color-success)",
                                                    fontWeight: 700,
                                                }}
                                            />
                                        </Box>
                                    </CardContent>
                                </CardActionArea>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Container>
    );
}
