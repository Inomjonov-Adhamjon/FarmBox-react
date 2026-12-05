import { Box, Stack } from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { Swiper, SwiperSlide } from "swiper/react"; // @ts-ignore
import SwiperCore, { Autoplay, Navigation, Pagination } from "swiper";
import { events } from "../../../lib/data/plans";

SwiperCore.use([Autoplay, Navigation, Pagination]);

export default function Events() {
    return (
        <div className="events-frame">
            <Stack className="events-main">
                <Box className="events-text">
                    <span className="home-product-section-title">What's Happening at FarmBox?</span>
                    <Box component="p" className="home-product-section-description">
                        Discover seasonal celebrations, special offers, and stories from our local farming community.
                    </Box>
                    <Box className="home-product-section-underline" aria-hidden="true" />
                </Box>

                <Swiper
                    className="events-info"
                    slidesPerView="auto"
                    centeredSlides
                    spaceBetween={30}
                    navigation={{
                        nextEl: ".swiper-button-next",
                        prevEl: ".swiper-button-prev",
                    }}
                    pagination={{
                        el: ".swiper-pagination",
                        clickable: true,
                    }}
                    autoplay={{
                        delay: 2000,
                        disableOnInteraction: true,
                    }}
                >
                    {events.map((value) => {
                        return (
                            <SwiperSlide key={value.title} className="events-info-frame">
                                <img src={value.img} className="events-img" alt={value.title} />
                                <Box className="events-desc">
                                    <Box className="events-bott">
                                        <Box className="bott-left">
                                            <strong className="event-title">{value.title}</strong>
                                            <p className="text-desc">{value.desc}</p>
                                        </Box>
                                    </Box>
                                </Box>
                            </SwiperSlide>
                        );
                    })}
                </Swiper>
                <Box className={"prev-next-frame"}>
                    <ArrowBackIosNewIcon className="swiper-button-prev" aria-label="Previous event" />
                    <div className={"dot-frame-pagination swiper-pagination"}></div>
                    <ArrowForwardIosIcon className="swiper-button-next" aria-label="Next event" />
                </Box>
            </Stack>
        </div>
    );
}
