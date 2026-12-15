import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Coupon } from "../../../lib/types/coupon";

interface CouponPageState {
    publicCoupons: Coupon[];
    loaded: boolean;
}

const initialState: CouponPageState = {
    publicCoupons: [],
    loaded: false,
};

const couponPageSlice = createSlice({
    name: "couponPage",
    initialState,
    reducers: {
        setPublicCoupons: (state, action: PayloadAction<Coupon[]>) => {
            state.publicCoupons = action.payload;
            state.loaded = true;
        },
        upsertPublicCoupon: (state, action: PayloadAction<Coupon>) => {
            const index = state.publicCoupons.findIndex(
                (coupon) => coupon._id === action.payload._id
            );
            if (index === -1) state.publicCoupons.push(action.payload);
            else state.publicCoupons[index] = action.payload;
        },
    },
});

export const { setPublicCoupons, upsertPublicCoupon } = couponPageSlice.actions;
export default couponPageSlice.reducer;
