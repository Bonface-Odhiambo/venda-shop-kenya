export function OrganizationStructuredData() {
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : process.env.NEXT_PUBLIC_APP_URL || "https://www.vendachain.com";
    
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Venda Shop",
    "url": baseUrl,
    "logo": {
      "@type": "ImageObject",
      "url": `${baseUrl}/venda-logo.png`,
      "width": 512,
      "height": 512
    },
    "description": "Wholesale consumer products in Kenya with unbeatable discounts. Fast delivery across Nairobi, Mombasa, Kisumu and all major cities.",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "KE",
      "addressLocality": "Nairobi",
      "addressRegion": "Nairobi County",
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Customer Service",
      "email": "vendas@vendachain.com",
      "areaServed": "KE",
      "availableLanguage": ["English", "Swahili"],
    },
    "sameAs": [
      "https://facebook.com/vendashopke",
      "https://twitter.com/vendashopke",
      "https://instagram.com/vendashopke",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

export function WebsiteStructuredData() {
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : process.env.NEXT_PUBLIC_APP_URL || "https://www.vendachain.com";
    
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Venda Shop",
    "url": baseUrl,
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${baseUrl}/?products_search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

interface ProductStructuredDataProps {
  product: {
    name: string;
    description: string;
    price: number;
    images: { url: string }[];
    category?: { name: string };
  };
}

export function ProductStructuredData({ product }: ProductStructuredDataProps) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": product.description,
    "image": product.images[0]?.url || "",
    "category": product.category?.name || "Products",
    "offers": {
      "@type": "Offer",
      "price": product.price,
      "priceCurrency": "KES",
      "availability": "https://schema.org/InStock",
      "seller": {
        "@type": "Organization",
        "name": "Venda Shop Kenya",
      },
    },
    "brand": {
      "@type": "Brand",
      "name": "Venda Shop",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

export function BreadcrumbStructuredData({ items }: { items: { name: string; url: string }[] }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

export function SiteNavigationStructuredData() {
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : process.env.NEXT_PUBLIC_APP_URL || "https://www.vendachain.com";
    
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": [
      {
        "@type": "SiteNavigationElement",
        "position": 1,
        "name": "Shop",
        "description": "Browse our wide selection of wholesale products",
        "url": `${baseUrl}/products`
      },
      {
        "@type": "SiteNavigationElement",
        "position": 2,
        "name": "Contact",
        "description": "Get in touch with Venda Shop customer service",
        "url": `${baseUrl}/contact`
      },
      {
        "@type": "SiteNavigationElement",
        "position": 3,
        "name": "About",
        "description": "Learn more about Venda Shop and our mission",
        "url": `${baseUrl}/about`
      },
      {
        "@type": "SiteNavigationElement",
        "position": 4,
        "name": "Become a Seller",
        "description": "Join Venda Shop as a seller and grow your business",
        "url": `${baseUrl}/become-seller`
      },
      {
        "@type": "SiteNavigationElement",
        "position": 5,
        "name": "Request Deal",
        "description": "Request special deals on bulk orders",
        "url": `${baseUrl}/request-deal`
      },
      {
        "@type": "SiteNavigationElement",
        "position": 6,
        "name": "Become Delivery Partner",
        "description": "Join our delivery network and earn with Venda Shop",
        "url": `${baseUrl}/become-delivery-person`
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
