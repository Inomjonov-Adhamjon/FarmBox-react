import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Store } from "../../../lib/types/member";

interface StoresPageState {
    stores: Store[];
    loaded: boolean;
}

const initialState: StoresPageState = {
    stores: [],
    loaded: false,
};

const storesPageSlice = createSlice({
    name: "storesPage",
    initialState,
    reducers: {
        setStores: (state, action: PayloadAction<Store[]>) => {
            state.stores = action.payload;
            state.loaded = true;
        },
        invalidateStoresCache: (state) => {
            state.stores = [];
            state.loaded = false;
        },
    },
});

export const { setStores, invalidateStoresCache } = storesPageSlice.actions;
export default storesPageSlice.reducer;
