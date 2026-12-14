import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // Cache Components is off: the storefront theme code (ported from
  // akaar-ecom-basic) relies on fetch ISR (`next.revalidate`) and reads
  // request data outside <Suspense>.
  experimental: {
    // Theme editor image uploads (see features/media); files are capped at 3 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
  images: {
    // Each store's images come from its own AMS media host, so any https
    // host is allowed.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    qualities: [75, 80, 85, 90],
    minimumCacheTTL: 2678400,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// next-intl request config for the storefront (locale from a cookie)
const withNextIntl = createNextIntlPlugin("./src/themes/shared/i18n.ts");

export default withNextIntl(nextConfig);
