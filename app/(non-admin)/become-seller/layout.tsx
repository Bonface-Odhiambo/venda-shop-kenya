import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Become a Seller - Start Selling on Venda Shop Kenya",
  description: "Join Venda Shop Kenya as a seller and reach thousands of customers. Sell wholesale products with 0% setup fee, fast delivery, and 24/7 support. Start your business today.",
  keywords: [
    "become a seller Kenya",
    "sell on Venda Shop",
    "online seller Kenya",
    "wholesale seller Kenya",
    "start selling online Kenya",
    "seller registration Kenya",
    "Venda Shop seller",
    "marketplace seller Kenya",
    "sell products online Kenya",
    "business opportunity Kenya",
    "e-commerce seller Kenya",
    "Nairobi seller",
  ],
  openGraph: {
    title: "Become a Seller - Start Selling on Venda Shop Kenya",
    description: "Join Venda Shop Kenya as a seller and reach thousands of customers. 0% setup fee, fast delivery, and 24/7 support.",
    type: "website",
  },
  alternates: {
    canonical: "/become-seller",
  },
  robots: {
    index: true,
    follow: true,
  },
};

function SellerStructuredData() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.vendachain.com";
  
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Become a Seller on Venda Shop",
    "description": "Join Venda Shop Kenya as a seller and reach thousands of customers. Sell wholesale products with 0% setup fee, fast delivery, and 24/7 support.",
    "provider": {
      "@type": "Organization",
      "name": "Venda Shop Kenya",
      "url": baseUrl,
    },
    "areaServed": {
      "@type": "Country",
      "name": "Kenya",
    },
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "KES",
      "description": "No setup fee to become a seller",
    },
  };

  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How do I become a seller on Venda Shop?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "To become a seller on Venda Shop, fill out the seller registration form with your business information, location, payout details, and upload required KYC documents including KRA PIN, Business Permit, National ID, and Certificate of Good Conduct.",
        },
      },
      {
        "@type": "Question",
        "name": "Is there a fee to become a seller?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No, there is 0% setup fee to become a seller on Venda Shop Kenya. You can start selling immediately after your application is approved.",
        },
      },
      {
        "@type": "Question",
        "name": "What documents do I need to register as a seller?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You need to provide: KRA PIN certificate, Business Permit, National ID (front and back), and Certificate of Good Conduct. All documents should be in PDF or image format.",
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

export default function BecomeSellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SellerStructuredData />
      {children}
    </>
  );
}
