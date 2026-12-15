import React, { useEffect, useState } from "react"
import { Box, Container, Divider, Stack } from "@mui/material";
import MemberService from "../../services/Member.Service";

export default function Statistics() {
    const [storeCount, setStoreCount] = useState<number | null>(null);
    const [storeCountUnavailable, setStoreCountUnavailable] = useState(false);

    useEffect(() => {
        let isMounted = true;

        new MemberService()
            .getStores()
            .then((stores) => {
                if (isMounted) setStoreCount(stores.length);
            })
            .catch((error) => {
                console.error("Could not load the store count:", error);
                if (isMounted) setStoreCountUnavailable(true);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <div className="static-frame">
            <Container>
                <Box className="stats-panel">
                    <Stack className="info">
                        <Stack className="static-box">
                            <Box className="static-num">
                                {storeCount !== null ? `${storeCount}+` : storeCountUnavailable ? "N/A" : "..."}
                            </Box>
                            <Box className="static-text">Partner Farms</Box>
                        </Stack>

                        <Divider
                            orientation="vertical"
                            flexItem
                            sx={{ height: 64, borderColor: "rgba(var(--color-primary-rgb), 0.25)", borderRightWidth: 2 }}
                        />

                        <Stack className="static-box">
                            <Box className="static-num">8+</Box>
                            <Box className="static-text">Korean Regions</Box>
                        </Stack>

                        <Divider
                            orientation="vertical"
                            flexItem
                            sx={{ height: 64, borderColor: "rgba(var(--color-primary-rgb), 0.25)", borderRightWidth: 2 }}
                        />

                        <Stack className="static-box">
                            <Box className="static-num">50+</Box>
                            <Box className="static-text">Fresh Products</Box>
                        </Stack>

                        <Divider
                            orientation="vertical"
                            flexItem
                            sx={{ height: 64, borderColor: "rgba(var(--color-primary-rgb), 0.25)", borderRightWidth: 2 }}
                        />

                        <Stack className="static-box">
                            <Box className="static-num">100%</Box>
                            <Box className="static-text">Farm Sourced</Box>
                        </Stack>
                    </Stack>
                </Box>
            </Container>
        </div>
    );
}