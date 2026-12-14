export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      /** Exposed through `env` in next.config.ts */
      server: string;
      amsPublickey: string;
      API_BASE_URL: string;
      AMS_PUBLIC_KEY: string;
      AMS_PRIVATE_KEY: string;
      NEXT_PUBLIC_BASE_URL: string;
      BKASH_BASE_URL: string;
      BKASH_APP_KEY: string;
      BKASH_APP_SECRET: string;
      BKASH_USERNAME: string;
      BKASH_PASSWORD: string;
      STORE_ID: string;
      STORE_PASS: string;
      IS_LIVE?: string;
      DEFAULT_LOCALE?: string;
      IS_QUALITY_STANDARDS?: string;
      NEXT_PUBLIC_FACEBOOK_PIXEL_ID?: string;
      NEXT_PUBLIC_HEADER_COLOR?: string;
      NEXT_PUBLIC_GTM_ENABLED?: string;
      NEXT_PUBLIC_FOR_MOTO_STUC?: string;
    }
  }

  interface Window {
    fbq: (
      action: string,
      name: string,
      params?: Record<string, unknown>,
      options?: Record<string, unknown>
    ) => void;
    /** Google Tag Manager data layer */
    dataLayer: Record<string, unknown>[];
  }
}

