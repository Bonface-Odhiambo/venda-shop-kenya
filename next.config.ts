import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: "/api/image-proxy",
        search: "**",
      },
      {
        pathname: "/**",
      },
    ],
    remotePatterns: [
      // ✅ Unsplash (fixes the 400 you saw on /_next/image?url=https://images.unsplash.com/...)
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },

      // ✅ Common CDNs / S3-compatible hosts
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.cloudfront.net",
        pathname: "/**",
      },

      // ✅ Tigris public hostnames (if you ever directly render them)
      {
        protocol: "https",
        hostname: "**.fly.storage.tigris.dev",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "fly.storage.tigris.dev",
        pathname: "/**",
      },

      // ✅ Your proxy route (same-origin). Query params are fine.
      {
        protocol: "https",
        hostname: "www.vendachain.com",
        pathname: "/api/image-proxy",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/api/image-proxy",
      },
    ],

    unoptimized: false,
    loader: "default",
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days

    // (Optional safety note: if you don't need SVGs from remote sources, set this to false)
    dangerouslyAllowSVG: true,

    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  serverExternalPackages: ["better-auth"],

  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@radix-ui/react-avatar",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-select",
      "@radix-ui/react-tabs",
      "@radix-ui/react-separator",
      "@radix-ui/react-slot",
    ],
  },

  turbopack: {},
  
  // Skip static optimization for authenticated routes
  skipTrailingSlashRedirect: true,

  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      config.infrastructureLogging = {
        level: "error",
      };
    }
    return config;
  },

  async redirects() {
    return [
      {
        source: "/products/:id((?!new$).*)",
        destination: "/product/:id",
        permanent: true,
      },
    ];
  },

};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,

  silent: !process.env.CI,
  widenClientFileUpload: true,

  reactComponentAnnotation: {
    enabled: true,
  },

  tunnelRoute: "/monitoring",
  hideSourceMaps: true,
  disableLogger: true,
  automaticVercelMonitors: true,
});
