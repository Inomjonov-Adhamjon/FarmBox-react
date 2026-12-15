import { createSlice } from "@reduxjs/toolkit";
import { HomePageState } from "../../../lib/types/screen";


const initialState: HomePageState = {
    popularProducts: [],
    newProducts: [],
    topStores: [],
};

const homePageSlice = createSlice({
    name: "homePage",
    initialState,
    reducers: {
        setPopularProducts: (state, action) => {
            state.popularProducts = action.payload
        },
        setNewProducts: (state, action) => {
            state.newProducts = action.payload
        },
        setTopStores: (state, action) => {
            state.topStores = action.payload
        },
        invalidateHomePageProductCaches: (state) => {
            state.popularProducts = [];
            state.newProducts = [];
        },
        invalidateHomePageStoreCache: (state) => {
            state.topStores = [];
        },
    },
});

export const {
    setPopularProducts,
    setNewProducts,
    setTopStores,
    invalidateHomePageProductCaches,
    invalidateHomePageStoreCache,
} =
    homePageSlice.actions;

const HomePageReducer = homePageSlice.reducer;
export default HomePageReducer;
