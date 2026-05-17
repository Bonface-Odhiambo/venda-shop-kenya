import type { Metadata, Viewport } from "next";

import { Urbanist } from "next/font/google";

import "./globals.css";



const font = Urbanist({ subsets: ["latin"] });

import CartProvider from "@/components/providers/cart-provider";

import { Toaster } from "@/components/ui/sonner";

import NextTopLoader from "nextjs-toploader";

import { InstallPromptWrapper } from "@/components/install-prompt-wrapper";

import { OrganizationStructuredData, WebsiteStructuredData, SiteNavigationStructuredData } from "@/components/structured-data";



export const metadata: Metadata = {

  title: {

    default: "Venda Shop - Wholesale Products with Unbeatable Discounts",

    template: "%s | Venda Shop",

  },

  description: "Buy wholesale consumer products at unbeatable prices. Venda Shop offers bulk discounts on electronics, fashion, home goods, and more. Fast delivery worldwide.",

  keywords: [

    "Venda Shop",

    "Venda Shop Kenya",

    "wholesale products Kenya",

    "bulk buying Kenya",

    "wholesale electronics Kenya",

    "cheap products Kenya",

    "online wholesale Kenya",

    "Nairobi wholesale",

    "bulk discounts Kenya",

    "wholesale marketplace Kenya",

    "buy in bulk Kenya",

    "wholesale fashion Kenya",

    "wholesale home goods Kenya",

  ],

  authors: [{ name: "Venda Shop" }],

  creator: "Venda Shop",

  publisher: "Venda Shop",

  metadataBase: process.env.NEXT_PUBLIC_APP_URL 

    ? new URL(process.env.NEXT_PUBLIC_APP_URL) 

    : new URL("http://localhost:3000"),

  alternates: {

    canonical: "/",

  },

  openGraph: {

    title: "Venda Shop - Wholesale Products with Unbeatable Discounts",

    description: "Buy wholesale consumer products at unbeatable prices. Fast delivery worldwide.",

    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",

    siteName: "Venda Shop",

    images: [

      {

        url: "/og-image.png",

        width: 1200,

        height: 630,

        alt: "Venda Shop - Wholesale Products",

      },

      {

        url: "/venda-logo.png",

        width: 512,

        height: 512,

        alt: "Venda Shop Logo",

      },

    ],

    locale: "en_KE",

    type: "website",

  },

  twitter: {

    card: "summary_large_image",

    title: "Venda Shop - Wholesale Products",

    description: "Buy wholesale consumer products at unbeatable prices.",

    images: ["/og-image.png"],

    creator: "@vendashopke",

  },

  robots: {

    index: true,

    follow: true,

    googleBot: {

      index: true,

      follow: true,

      "max-video-preview": -1,

      "max-image-preview": "large",

      "max-snippet": -1,

    },

  },

  manifest: "/manifest.json",

  icons: {

    icon: "/favicon.ico",

    apple: "/icon-192.png",

  },

  appleWebApp: {

    capable: true,

    statusBarStyle: "default",

    title: "Venda Shop",

  },

};



export const viewport: Viewport = {

  themeColor: "#000000",

  width: "device-width",

  initialScale: 1,

  maximumScale: 1,

};



export default function RootLayout({

  children,

}: Readonly<{

  children: React.ReactNode;

}>) {

  return (

    <html lang="en">

      <head>

        <OrganizationStructuredData />

        <WebsiteStructuredData />

        <SiteNavigationStructuredData />

        <link rel="manifest" href="/manifest.json" />

        <meta name="apple-mobile-web-app-capable" content="yes" />

        <meta name="apple-mobile-web-app-status-bar-style" content="default" />

        <meta name="apple-mobile-web-app-title" content="Venda Shop" />

        <link rel="apple-touch-icon" href="/icon-192.png" />

        <script

          dangerouslySetInnerHTML={{

            __html: `

              // Comprehensive error suppression for development

              (function() {

                const suppressedPatterns = [

                  'module factory is not available',

                  'was instantiated.*but the module factory is not available',

                  'It might have been deleted in an HMR update',

                  'params.otherChunks is not iterable',

                  'Failed to fetch',

                  'negative time stamp',

                  'Performance',

                  'measure'

                ];

                

                const shouldSuppress = function(message) {

                  if (!message) return false;

                  const str = typeof message === 'string' ? message : (message.message || String(message));

                  return suppressedPatterns.some(function(pattern) {

                    return new RegExp(pattern, 'i').test(str);

                  });

                };

                

                // Override console.error

                const originalError = console.error;

                console.error = function() {

                  const args = Array.prototype.slice.call(arguments);

                  const message = args.join(' ');

                  if (!shouldSuppress(message)) {

                    originalError.apply(console, args);

                  }

                };

                

                // Override console.warn

                const originalWarn = console.warn;

                console.warn = function() {

                  const args = Array.prototype.slice.call(arguments);

                  const message = args.join(' ');

                  if (!shouldSuppress(message)) {

                    originalWarn.apply(console, args);

                  }

                };

                

                // Global error handler

                window.addEventListener('error', function(event) {

                  if (shouldSuppress(event.message || event.error)) {

                    event.preventDefault();

                    event.stopPropagation();

                    return false;

                  }

                });

                

                // Promise rejection handler

                window.addEventListener('unhandledrejection', function(event) {

                  if (shouldSuppress(event.reason)) {

                    event.preventDefault();

                    return false;

                  }

                });

              })();

            `,

          }}

        />

      </head>

      <CartProvider>

        <body className={`${font.className} antialiased`}>

          {children}

          <NextTopLoader />

          <Toaster />

          <InstallPromptWrapper />

        </body>

      </CartProvider>

    </html>

  );

}

