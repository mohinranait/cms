import { configureStore } from "@reduxjs/toolkit";
import cartSlice from "./slices/cartSlice";
import apiSlice from "./api/apiSlice";
import authSlice from "./slices/authSlice";
import commonSlice, { type CommonState } from "./slices/commonSlice";

/** Data the store can start with (settings & translations from the server). */
export interface PreloadedState {
	common?: CommonState;
}

/** Creates a store; server and browser start from the same preloaded data. */
export const makeStore = (preloadedState?: PreloadedState) => {
const store = configureStore({
	reducer: {
		cart: cartSlice,
		[apiSlice.reducerPath]: apiSlice.reducer,
		auth: authSlice,
		common: commonSlice,
	},
	preloadedState,
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware().concat(apiSlice.middleware),
});

// Add local storage persistence
store.subscribe(() => {
	const cartState = store.getState().cart;
	// Don't overwrite the saved cart before it has been loaded
	if (!cartState.isCartHydrated) return;

	try {
		localStorage.setItem("cart_items", JSON.stringify(cartState.cart));
	} catch (error) {
		console.error("Error saving cart items to local storage:", error);
	}

	// ✅ NEW: keep the affiliate referral code in sync with local storage
	try {
		if (cartState.affiliateReferralCode) {
			localStorage.setItem(
				"affiliate_referral_code",
				cartState.affiliateReferralCode
			);
		} else {
			localStorage.removeItem("affiliate_referral_code");
		}
	} catch (error) {
		console.error("Error saving affiliate referral code:", error);
	}
});

return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

let browserStore: AppStore | undefined;

// Server: a fresh store for every request, so no data leaks between visitors
// or stores. Browser: one store for the whole session.
export const getStore = (preloadedState?: PreloadedState): AppStore => {
	if (typeof window === "undefined") return makeStore(preloadedState);
	if (!browserStore) browserStore = makeStore(preloadedState);
	return browserStore;
};