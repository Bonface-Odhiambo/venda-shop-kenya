import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Become a Delivery Partner - Join Venda Shop Kenya",
  description: "Join Venda Shop Kenya as a delivery partner and start earning. Flexible hours, competitive pay, and support. Deliver products to customers across Kenya.",
  keywords: [
    "delivery partner Kenya",
    "delivery job Kenya",
    "courier Kenya",
    "delivery driver Kenya",
    "Venda Shop delivery",
    "earn as delivery partner",
    "delivery person Kenya",
    "Nairobi delivery jobs",
    "flexible delivery work Kenya",
    "delivery partner registration",
    "become delivery rider Kenya",
    "delivery opportunities Kenya",
  ],
  openGraph: {
    title: "Become a Delivery Partner - Join Venda Shop Kenya",
    description: "Join Venda Shop Kenya as a delivery partner and start earning. Flexible hours, competitive pay, and support.",
    type: "website",
  },
  alternates: {
    canonical: "/become-delivery-person",
  },
  robots: {
    index: true,
    follow: true,
  },
};

function DeliveryPartnerStructuredData() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.vendachain.com";
  
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Become a Delivery Partner with Venda Shop",
    "description": "Join Venda Shop Kenya as a delivery partner and start earning. Flexible hours, competitive pay, and support. Deliver products to customers across Kenya.",
    "provider": {
      "@type": "Organization",
      "name": "Venda Shop Kenya",
      "url": baseUrl,
    },
    "areaServed": {
      "@type": "Country",
      "name": "Kenya",
    },
    "serviceType": "Delivery Services",
  };

  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How do I become a delivery partner with Venda Shop?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "To become a delivery partner, complete the registration form with your personal information, service location, payout details, and upload required documents including KRA PIN, Business Permit, National ID, and Certificate of Good Conduct.",
        },
      },
      {
        "@type": "Question",
        "name": "What are the requirements to be a delivery partner?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You need to provide valid KYC documents: KRA PIN certificate, Business Permit, National ID (front and back), and Certificate of Good Conduct. You also need a phone number and service location details.",
        },
      },
      {
        "@type": "Question",
        "name": "How do I get paid as a delivery partner?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You can choose to receive payments via M-Pesa Paybill or M-Pesa Till Number. Simply provide your preferred payout method during registration.",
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

export default function BecomeDeliveryPersonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <DeliveryPartnerStructuredData />
      {children}
    </>
  );
}
