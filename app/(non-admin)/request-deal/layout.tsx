import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Request a Deal - Special Wholesale Prices | Venda Shop Kenya",
  description: "Request special deals on bulk orders at Venda Shop Kenya. Get custom quotes, better prices, and exclusive wholesale offers. We'll find the best deals for your business needs.",
  keywords: [
    "request deal Kenya",
    "wholesale deals Kenya",
    "bulk order deals",
    "special pricing Kenya",
    "custom quote Kenya",
    "wholesale discount Kenya",
    "bulk purchase Kenya",
    "business deals Kenya",
    "negotiate price Kenya",
    "Venda Shop deals",
    "wholesale inquiry Kenya",
    "bulk order quote Kenya",
  ],
  openGraph: {
    title: "Request a Deal - Special Wholesale Prices | Venda Shop Kenya",
    description: "Request special deals on bulk orders. Get custom quotes and exclusive wholesale offers tailored to your business needs.",
    type: "website",
  },
  alternates: {
    canonical: "/request-deal",
  },
  robots: {
    index: true,
    follow: true,
  },
};

function RequestDealStructuredData() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.vendachain.com";
  
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Request a Special Deal",
    "description": "Request special wholesale deals and custom quotes for bulk orders. Get exclusive pricing tailored to your business needs.",
    "provider": {
      "@type": "Organization",
      "name": "Venda Shop Kenya",
      "url": baseUrl,
    },
    "areaServed": {
      "@type": "Country",
      "name": "Kenya",
    },
    "serviceType": "Wholesale Deal Requests",
  };

  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How do I request a special deal on Venda Shop?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Fill out the deal request form with details about the product you need, desired price range, quantity, and any specific requirements. Our admin team will review your request and respond within 24-48 hours with available options.",
        },
      },
      {
        "@type": "Question",
        "name": "What information should I include in my deal request?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Include the product name or description, desired price range, quantity needed, delivery timeline, and any specific requirements. The more details you provide, the better we can match your needs.",
        },
      },
      {
        "@type": "Question",
        "name": "How long does it take to get a response to my deal request?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Our admin team typically responds to deal requests within 24-48 hours. We'll search for the best deals matching your requirements and contact you with available options.",
        },
      },
      {
        "@type": "Question",
        "name": "Can I request deals for bulk orders?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Deal requests are perfect for bulk orders. We specialize in wholesale and can offer better pricing for larger quantities. Just specify the quantity you need in your request.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />
    </>
  );
}

export default function RequestDealLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RequestDealStructuredData />
      {children}
    </>
  );
}
