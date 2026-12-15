import { RootState } from "../../store";

export const selectPublicCoupons = (state: RootState) => state.couponPage.publicCoupons;
export const selectPublicCouponsLoaded = (state: RootState) => state.couponPage.loaded;
