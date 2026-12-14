"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { ToastContainer } from "react-toastify";
import { getStore } from "@glossyglow/store";
import { initialState as commonInitialState } from "@glossyglow/store/slices/commonSlice";
import {
  hydrateCart,
  loadAffiliateReferralCodeFromLocalStorage,
  loadCartItemsFromLocalStorage,
} from "@glossyglow/store/slices/cartSlice";
import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";

interface ReduxProviderProps {
  children: ReactNode;
  settings?: Settings;
  translations?: Translations;
}

const ReduxProvider = ({ children, settings, translations }: ReduxProviderProps) => {
  // Start with the server's settings & translations so the first client
  // render matches the server HTML.
  const [store] = useState(() =>
    getStore({
      common: {
        ...commonInitialState,
        settings: settings ?? commonInitialState.settings,
        translations: translations ?? commonInitialState.translations,
      },
    })
  );

  // Restore the saved cart after the first render
  useEffect(() => {
    store.dispatch(
      hydrateCart({
        cart: loadCartItemsFromLocalStorage(),
        affiliateReferralCode: loadAffiliateReferralCodeFromLocalStorage(),
      })
    );
  }, [store]);

  return (
    <Provider store={store}>
      {children}
      <ToastContainer />
    </Provider>
  );
};

export default ReduxProvider;
