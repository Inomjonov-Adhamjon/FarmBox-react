import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import { Box, Stack } from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { Swiper, SwiperSlide } from "swiper/react"; // @ts-ignore
import SwiperCore, { Autoplay, Navigation, Pagination } from "swiper";
import { CouponDiscountType, CouponStatus } from "../../../lib/enums/coupon.enum";
import { Coupon } from "../../../lib/types/coupon";
import { getCouponImageUrl } from "../../../lib/utils/coupon";
import CouponService from "../../services/Coupon.Service";
import { AppDispatch } from "../../store";
import { selectPublicCoupons, selectPublicCouponsLoaded } from "../couponPage/selector";
import { setPublicCoupons } from "../couponPage/slice";

SwiperCore.use([Autoplay, Navigation, Pagination]);

const isCurrentlyAvailable = (coupon: Coupon, now: number): boolean => {
    const startDate = new Date(coupon.startDate).getTime();
    const expiryDate = new Date(coupon.expiryDate).getTime();
    return coupon.couponStatus === CouponStatus.ACTIVE &&
        Number.isFinite(startDate) &&
        Number.isFinite(expiryDate) &&
        startDate <= now &&
        expiryDate >= now &&
        (coupon.usageCount ?? 0) < coupon.usageLimit;
};

const formatDiscount = (coupon: Coupon): string => {
    if (coupon.discountType === CouponDiscountType.FREE_SHIPPING) return "Free shipping";
    if (coupon.discountType === CouponDiscountType.PERCENTAGE) {
        return `${coupon.discountValue}% off`;
    }
    return `$${coupon.discountValue.toFixed(2)} off`;
};

export default function Events() {
    const dispatch = useDispatch<AppDispatch>();
    const publicCoupons = useSelector(selectPublicCoupons);
    const couponsLoaded = useSelector(selectPublicCouponsLoaded);
    const coupons = publicCoupons.filter((coupon) => isCurrentlyAvailable(coupon, Date.now()));

    useEffect(() => {
        if (couponsLoaded) return;

        let isMounted = true;
        new CouponService()
            .getPublicCoupons()
            .then((data) => {
                if (isMounted) dispatch(setPublicCoupons(data));
            })
            .catch((error) => console.error("Could not load homepage coupons:", error));

        return () => {
            isMounted = false;
        };
    }, [couponsLoaded, dispatch]);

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

                {coupons.length > 0 ? (
                    <Swiper
                        className="events-info"
                        slidesPerView="auto"
                        centeredSlides
                        spaceBetween={30}
                        navigation={{ nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" }}
                        pagination={{ el: ".swiper-pagination", clickable: true }}
                        autoplay={coupons.length > 1 ? { delay: 3000, disableOnInteraction: true } : false}
                        loop={false}
                    >
                        {coupons.map((coupon) => {
                            const image = coupon.couponImage[0]
                                ? getCouponImageUrl(coupon.couponImage[0])
                                : "/images/store-default.jpg";
                            return (
                                <SwiperSlide key={coupon._id} className="events-info-frame">
                                    <RouterLink
                                        className="events-coupon-link"
                                        to={`/coupons/${encodeURIComponent(coupon._id)}`}
                                        aria-label={`View coupon: ${coupon.couponName}`}
                                    >
                                        <img src={image} className="events-img" alt={coupon.couponName} />
                                        <Box className="events-desc">
                                            <Box className="events-bott">
                                                <Box className="bott-left">
                                                    <span className="events-coupon-discount">{formatDiscount(coupon)}</span>
                                                    <strong className="event-title">{coupon.couponName}</strong>
                                                    <p className="text-desc">
                                                        {coupon.couponDesc?.trim() || "Explore this special offer from a local FarmBox store."}
                                                    </p>
                                                    <span className="events-coupon-action">View coupon <ArrowForwardIosIcon aria-hidden="true" /></span>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </RouterLink>
                                </SwiperSlide>
                            );
                        })}
                    </Swiper>
                ) : (
                    <Box className="events-empty" role="status">
                        {couponsLoaded ? "No active coupons right now. Check back soon for new offers." : "Loading current coupons..."}
                    </Box>
                )}
                {coupons.length > 1 && (
                    <Box className="prev-next-frame">
                        <ArrowBackIosNewIcon className="swiper-button-prev" aria-label="Previous coupon" />
                        <div className="dot-frame-pagination swiper-pagination" />
                        <ArrowForwardIosIcon className="swiper-button-next" aria-label="Next coupon" />
                    </Box>
                )}
            </Stack>
        </div>
    );
}
