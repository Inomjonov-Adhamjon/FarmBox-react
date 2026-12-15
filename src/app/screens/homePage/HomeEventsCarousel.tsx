import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    ArrowForward,
    ChevronLeft,
    ChevronRight,
    Pause,
    PlayArrow,
} from "@mui/icons-material";
import { Box, Container } from "@mui/material";
import { useHistory } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore, { Autoplay } from "swiper";
import "swiper/css";
import { CouponDiscountType, CouponStatus } from "../../../lib/enums/coupon.enum";
import { getCouponImageUrl } from "../../../lib/utils/coupon";
import { Coupon } from "../../../lib/types/coupon";
import CouponService from "../../services/Coupon.Service";
import { AppDispatch } from "../../store";
import { selectPublicCoupons, selectPublicCouponsLoaded } from "../couponPage/selector";
import { setPublicCoupons } from "../couponPage/slice";

SwiperCore.use([Autoplay]);

interface CarouselController {
    slidePrev: () => void;
    slideNext: () => void;
    autoplay: {
        start: () => void;
        stop: () => void;
    };
}

const isCurrentlyAvailable = (coupon: Coupon, now: number): boolean => {
    const startDate = new Date(coupon.startDate).getTime();
    const expiryDate = new Date(coupon.expiryDate).getTime();
    const usageCount = coupon.usageCount ?? 0;
    return coupon.couponStatus === CouponStatus.ACTIVE &&
        Number.isFinite(startDate) &&
        Number.isFinite(expiryDate) &&
        startDate <= now &&
        expiryDate >= now &&
        usageCount < coupon.usageLimit;
};

const formatDate = (value: string): string => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-US", {
        month: "2-digit",
        day: "2-digit",
    }).format(date).replace("/", ".");
};

const formatDiscount = (coupon: Coupon): string => {
    if (coupon.discountType === CouponDiscountType.FREE_SHIPPING) return "Free shipping";
    if (coupon.discountType === CouponDiscountType.PERCENTAGE) {
        return `${coupon.discountValue}% off`;
    }
    return `$${coupon.discountValue.toFixed(2)} off`;
};

export default function HomeEventsCarousel() {
    const history = useHistory();
    const dispatch = useDispatch<AppDispatch>();
    const swiperRef = useRef<CarouselController | null>(null);
    const publicCoupons = useSelector(selectPublicCoupons);
    const couponsLoaded = useSelector(selectPublicCouponsLoaded);
    const coupons = publicCoupons.filter((coupon) => isCurrentlyAvailable(coupon, Date.now()));
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);
    const hasCoupons = coupons.length > 0;

    useEffect(() => {
        if (couponsLoaded) return;

        let isMounted = true;
        new CouponService()
            .getPublicCoupons()
            .then((data) => {
                if (!isMounted) return;
                dispatch(setPublicCoupons(data));
            })
            .catch((error) => {
                console.error("Could not load homepage coupons:", error);
            });

        return () => {
            isMounted = false;
        };
    }, [couponsLoaded, dispatch]);

    const toggleAutoplay = () => {
        const swiper = swiperRef.current;
        if (!swiper) return;
        if (isPlaying) swiper.autoplay.stop();
        else swiper.autoplay.start();
        setIsPlaying(!isPlaying);
    };

    return (
        <section className="home-promo-section" aria-label="Featured coupons and events">
            <Container maxWidth={false} className="home-promo-container">
                <div className="home-promo-viewport">
                    <Swiper
                        key={hasCoupons ? "default-and-coupons" : "default-only"}
                        className="home-promo-swiper"
                        slidesPerView={1}
                        loop={hasCoupons}
                        autoplay={hasCoupons
                            ? { delay: 5000, disableOnInteraction: false }
                            : false}
                        onSwiper={(swiper) => {
                            swiperRef.current = swiper;
                            setActiveIndex(0);
                            setIsPlaying(hasCoupons);
                        }}
                        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                    >
                        <SwiperSlide key="default-hero">
                            <section className="home-hero home-promo-fallback">
                                <div className="home-hero-copy">
                                    <h1>
                                        <span className="home-hero-lead-in">
                                            DISCOVER THE BEAUTY OF
                                        </span>
                                        <span className="home-hero-highlight">Freshness</span>
                                        <span className="home-hero-closing">
                                            in Every Season.
                                        </span>
                                    </h1>
                                    <div className="home-hero-divider" aria-hidden="true" />
                                    <p className="home-hero-description">
                                        Bringing Korea’s finest seasonal produce straight from
                                        local farms to your table.
                                    </p>
                                </div>
                                <div className="home-hero-art" aria-hidden="true">
                                    <div className="home-hero-circle" />
                                    <img src="/images/IMG_8953.PNG" alt="" />
                                </div>
                            </section>
                        </SwiperSlide>
                        {coupons.map((coupon) => {
                            const imageUrl = coupon.couponImage[0]
                                ? getCouponImageUrl(coupon.couponImage[0])
                                : "/images/store-default.jpg";
                            const description = coupon.couponDesc?.trim() ||
                                "A special offer from one of our FarmBox stores";
                            const descriptionWithPunctuation = /[.!?]$/.test(description)
                                ? description
                                : `${description}.`;
                            const dateRange = [
                                formatDate(coupon.startDate),
                                formatDate(coupon.expiryDate),
                            ].filter(Boolean).join(" — ");

                            return (
                                <SwiperSlide key={coupon._id}>
                                    <article
                                        className="home-promo-slide home-promo-coupon"
                                        style={{
                                            backgroundImage: `linear-gradient(90deg, rgba(var(--color-secondary-rgb), 0.1), rgba(var(--color-secondary-rgb), 0.02)), url(${JSON.stringify(imageUrl)})`,
                                        }}
                                    >
                                        <div className="home-promo-copy">
                                            <div className="home-promo-meta">
                                                <span className={`home-promo-badge ${
                                                    coupon.discountType === CouponDiscountType.FREE_SHIPPING
                                                        ? ""
                                                        : "home-promo-badge-discount"
                                                }`}>
                                                    Event coupon · {formatDiscount(coupon)}
                                                </span>
                                                {dateRange && (
                                                    <time className="home-promo-dates">
                                                        {dateRange}
                                                    </time>
                                                )}
                                            </div>
                                            <h2>{coupon.couponName}</h2>
                                            <p>
                                                {descriptionWithPunctuation} Click this event to
                                                reveal and claim your seasonal coupon.
                                            </p>
                                            <button
                                                type="button"
                                                className="home-promo-link"
                                                onClick={() => history.push(
                                                    `/coupons/${encodeURIComponent(coupon._id)}`
                                                )}
                                            >
                                                View Event Coupon
                                                <ArrowForward aria-hidden="true" />
                                            </button>
                                        </div>
                                    </article>
                                </SwiperSlide>
                            );
                        })}
                    </Swiper>

                    {hasCoupons && (
                        <>
                            <button
                                type="button"
                                className="home-promo-arrow home-promo-arrow-prev"
                                aria-label="Previous slide"
                                onClick={() => swiperRef.current?.slidePrev()}
                            >
                                <ChevronLeft aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                className="home-promo-arrow home-promo-arrow-next"
                                aria-label="Next slide"
                                onClick={() => swiperRef.current?.slideNext()}
                            >
                                <ChevronRight aria-hidden="true" />
                            </button>
                        </>
                    )}

                    {hasCoupons && (
                        <Box className="home-promo-controls">
                            <button
                                type="button"
                                className="home-promo-play-toggle"
                                aria-label={isPlaying ? "Pause carousel" : "Play carousel"}
                                onClick={toggleAutoplay}
                            >
                                {isPlaying
                                    ? <Pause aria-hidden="true" />
                                    : <PlayArrow aria-hidden="true" />}
                            </button>
                            <span className="home-promo-count">
                                {String(activeIndex + 1).padStart(2, "0")}
                                {" / "}
                                {String(coupons.length + 1).padStart(2, "0")}
                            </span>
                        </Box>
                    )}
                </div>
            </Container>
        </section>
    );
}
