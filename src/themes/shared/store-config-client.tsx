"use client";

import { createContext, use, type ReactNode } from "react";
import type { StorefrontPublicConfig } from "@/features/storefront/types";

const StoreConfigContext = createContext<StorefrontPublicConfig | null>(null);

// In the browser one page only ever belongs to one store, so plain modules
// (axios instance, pixel helpers) can read the config from here.
let browserConfig: StorefrontPublicConfig | null = null;

function rememberBrowserConfig(config: StorefrontPublicConfig) {
  if (typeof window !== "undefined") browserConfig = config;
}

export function StoreConfigProvider({
  config,
  children,
}: {
  config: StorefrontPublicConfig;
  children: ReactNode;
}) {
  // Set during render (not in an effect) so child effects that fetch already see it.
  rememberBrowserConfig(config);
  return <StoreConfigContext value={config}>{children}</StoreConfigContext>;
}

/** The current store's browser-safe config. */
export function useStoreConfig(): StorefrontPublicConfig {
  const config = use(StoreConfigContext);
  if (!config) throw new Error("useStoreConfig must be used inside StoreConfigProvider");
  return config;
}

/** A theme setting of the current store. */
export function useThemeSetting<T extends string | number | boolean>(key: string, fallback: T): T {
  const value = useStoreConfig().settings[key];
  return (value ?? fallback) as T;
}

/** For non-React browser code. Null on the server. */
export function getBrowserStoreConfig(): StorefrontPublicConfig | null {
  return browserConfig;
}
