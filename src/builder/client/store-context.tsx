"use client";

import { createContext, use, type ReactNode } from "react";

export type StoreClientConfig = {
  slug: string;
  name: string;
  currencySymbol: string;
  /** Rendered inside the page builder */
  edit: boolean;
};

const StoreContext = createContext<StoreClientConfig>({ slug: "", name: "", currencySymbol: "৳", edit: false });

export function StoreProvider({ value, children }: { value: StoreClientConfig; children: ReactNode }) {
  return <StoreContext value={value}>{children}</StoreContext>;
}

export function useStore() {
  return use(StoreContext);
}
