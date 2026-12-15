import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Container } from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import { CouponDiscountType } from "../../../lib/enums/coupon.enum";
import { Coupon } from "../../../lib/types/coupon";
import { Store } from "../../../lib/types/member";
import { getCouponImageUrl } from "../../../lib/utils/coupon";
import { profileImageUrl } from "../../../lib/config";
import { CartItem } from "../../../lib/types/search";
import CouponService from "../../services/Coupon.Service";
import MemberService from "../../services/Member.Service";
import { AppDispatch, RootState } from "../../store";
import { upsertPublicCoupon } from "./slice";
import { selectPublicCoupons } from "./selector";
import StoreProducts from "../productsPage/StoreProducts";
import "../../../css/coupon.css";

interface CouponDetailPageProps {
    onAdd: (item: CartItem) => void;
}

export default function CouponDetailPage({ onAdd }: CouponDetailPageProps) {
    const { couponId } = useParams<{ couponId: string }>();
    const dispatch = useDispatch<AppDispatch>();
    const cachedCoupon = useSelector((state: RootState) =>
        selectPublicCoupons(state).find((item) => item._id === couponId) ?? null
    );
    const [coupon, setCoupon] = useState<Coupon | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [couponCopied, setCouponCopied] = useState(false);
    const [couponCopyFailed, setCouponCopyFailed] = useState(false);
    const [store, setStore] = useState<Store | null>(null);
    const [storeLoading, setStoreLoading] = useState(true);
    const [storeError, setStoreError] = useState(false);
    const storeId = coupon?.storeId;

    const copyCouponCode = async () => {
        if (!coupon) return;
        try {
            await navigator.clipboard.writeText(coupon.couponCode);
            setCouponCopied(true);
            setCouponCopyFailed(false);
        } catch (error) {
            console.error("Could not copy coupon code:", error);
            setCouponCopied(false);
            setCouponCopyFailed(true);
        }
    };

    const discountLabel = (coupon: Coupon): string => {
        if (coupon.discountType === CouponDiscountType.FREE_SHIPPING) return "free delivery";
        if (coupon.discountType === CouponDiscountType.PERCENTAGE) return `${coupon.discountValue}% off`;
        return `$${coupon.discountValue.toFixed(2)} off`;
    };

    useEffect(() => {
        if (cachedCoupon) {
            setCoupon(cachedCoupon);
            setHasError(false);
            setIsLoading(false);
            return;
        }

        let isMounted = true;
        setCoupon(null);
        setIsLoading(true);
        setHasError(false);
        new CouponService()
            .getPublicCoupon(couponId)
            .then((data) => {
                if (isMounted) {
                    setCoupon(data);
                    dispatch(upsertPublicCoupon(data));
                }
            })
            .catch((error) => {
                console.error("Could not load coupon details:", error);
                if (isMounted) setHasError(true);
            })
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [cachedCoupon, couponId, dispatch]);

    useEffect(() => {
        if (!storeId) return;

        let isMounted = true;
        setStore(null);
        setStoreLoading(true);
        setStoreError(false);
        new MemberService()
            .getStoreById(storeId)
            .then((data) => {
                if (isMounted) setStore(data);
            })
            .catch((error) => {
                console.error("Could not load coupon store details:", error);
                if (isMounted) setStoreError(true);
            })
            .finally(() => {
                if (isMounted) setStoreLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [storeId]);

    return (
        <div className="products-page">
            {isLoading ? (
                <Container className="products-container">
                    <Box className="no-data" role="status">Loading coupon details...</Box>
                </Container>
            ) : hasError ? (
                <Container className="products-container">
                    <Box className="no-data" role="alert">
                        Could not load coupon details. Please try again later.
                    </Box>
                </Container>
            ) : !coupon ? (
                <Container className="products-container">
                    <Box className="no-data" role="alert">This coupon could not be found.</Box>
                </Container>
            ) : (
                <>
                    <Container className="products-container coupon-products-container">
                        <div className="coupon-top-layout">
                            <div className="coupon-main-column">
                            <section id="coupon-gallery" className="coupon-event-gallery" aria-label="Coupon gallery">
                                <figure className="coupon-event-hero">
                                    <img src={coupon.couponImage[0] ? getCouponImageUrl(coupon.couponImage[0]) : "/images/store-default.jpg"} alt={coupon.couponName} />
                                    <figcaption className="coupon-event-hero-content">
                                        <span className="coupon-event-badge">Event coupon - {discountLabel(coupon)}</span>
                                        <p className="coupon-event-dates">{new Date(coupon.startDate).toLocaleDateString()} &nbsp;-&nbsp; {new Date(coupon.expiryDate).toLocaleDateString()}</p>
                                        <h1>{coupon.couponName}</h1>
                                        {coupon.couponDesc && <p className="coupon-event-description">{coupon.couponDesc}</p>}
                                    </figcaption>
                                </figure>
                                <nav className="coupon-event-nav" aria-label="Coupon page sections">
                                    <a href="#coupon-gallery" className="coupon-event-nav-link">Event Gallery</a>
                                    <a href="#coupon-products" className="coupon-event-nav-link">Coupon Products</a>
                                    <RouterLink to="/stores" className="coupon-event-nav-link">Store Info</RouterLink>
                                </nav>
                                <div className="coupon-event-grid">
                                    {Array.from({ length: 4 }, (_, index) => {
                                        const imageIndex = index + 1;
                                        const imageCaption = ["Dawn Harvest in Busan", "Hand-Selected Produce", "Crisp Seasonal Greens", "Fresh from the Farm"][index];
                                        const image = coupon.couponImage[imageIndex];
                                        return (
                                            <figure key={imageIndex} className={`coupon-event-thumb coupon-event-thumb-${imageIndex}`}>
                                                <img src={image ? getCouponImageUrl(image) : "/images/store-default.jpg"} alt={`${coupon.couponName}, ${imageCaption}`} />
                                                <figcaption className="coupon-event-image-label">0{imageIndex + 1} &nbsp; {imageCaption}</figcaption>
                                            </figure>
                                        );
                                    })}
                                </div>
                            </section>
                            <section id="coupon-products" className="coupon-product-section" aria-label="Store products">
                                <div className="coupon-products-heading">
                                    <p>Event picks</p>
                                    <h2>Fresh selections for this coupon</h2>
                                    <span>Apply code <strong>{coupon.couponCode}</strong> for {discountLabel(coupon)}</span>
                                </div>
                                <div id="coupon-products-panel">
                                    <StoreProducts key={coupon._id} storeId={coupon.storeId} onAdd={onAdd} couponMode couponId={coupon._id} />
                                </div>
                                <div className="coupon-other-actions">
                                    <RouterLink className="coupon-secondary-button" to="/">See other coupons</RouterLink>
                                </div>
                            </section>
                            </div>
                            <aside className="coupon-sticky-sidebar">
                            <section className="coupon-detail-card coupon-overview-offer" aria-labelledby="coupon-detail-title">
                                <div className="coupon-detail-main">
                                    <div className="coupon-offer-heading">
                                        <span className="coupon-active-badge">Event coupon</span>
                                        <span className="coupon-offer-dates">{new Date(coupon.startDate).toLocaleDateString(undefined, { month: "short", day: "2-digit" })} - {new Date(coupon.expiryDate).toLocaleDateString(undefined, { month: "short", day: "2-digit" })}</span>
                                    </div>
                                    <div className="coupon-offer-value">
                                        <div><span>Discount</span><strong>{discountLabel(coupon).toUpperCase()}</strong></div>
                                        <div><span>Code</span><strong>{coupon.couponCode}</strong></div>
                                    </div>
                                    <p className="coupon-offer-note">Valid on eligible products with a minimum order of ${coupon.minimumOrderAmount.toFixed(2)}.</p>
                                    <button className="coupon-claim-button" type="button" onClick={() => void copyCouponCode()}>
                                        <ConfirmationNumberOutlinedIcon />
                                        {couponCopyFailed ? "Copy failed" : couponCopied ? "Coupon copied" : "Copy coupon"}
                                    </button>
                                </div>
                            </section>
                            <section className="coupon-detail-card coupon-store-info-card" aria-label="Store information">
                                {storeLoading ? (
                                    <p role="status">Loading store information...</p>
                                ) : storeError ? (
                                    <p role="alert">Could not load store information.</p>
                                ) : store ? (
                                    <>
                                        <img
                                            className="coupon-store-info-image"
                                            src={store.storeImage ? profileImageUrl(store.storeImage) : "/images/store-default.jpg"}
                                            alt={store.storeName}
                                        />
                                        <h2>{store.storeName}</h2>
                                        {store.storeAddress && <p>{store.storeAddress}</p>}
                                        {store.storePhone && <p>{store.storePhone}</p>}
                                        {store.storeDesc && <p>{store.storeDesc}</p>}
                                        <RouterLink
                                            className="coupon-secondary-button coupon-store-products-link"
                                            to={`/products/store/${encodeURIComponent(store._id)}`}
                                        >
                                            Shop this store
                                        </RouterLink>
                                    </>
                                ) : (
                                    <p role="alert">Store information is unavailable.</p>
                                )}
                            </section>
                            </aside>
                        </div>
                    </Container>
                </>
            )}
        </div>
    );
}
