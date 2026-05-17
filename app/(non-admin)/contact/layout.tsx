import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us - Venda Shop Kenya",
  description: "Get in touch with Venda Shop customer service. Contact us via email, phone, or WhatsApp for wholesale product inquiries, bulk orders, and support. Available 24/7.",
  keywords: [
    "contact Venda Shop",
    "Venda Shop contact",
    "wholesale contact Kenya",
    "customer service Kenya",
    "Venda Shop email",
    "Venda Shop phone",
    "wholesale support",
  ],
  openGraph: {
    title: "Contact Venda Shop - Customer Service & Support",
    description: "Get in touch with our team for wholesale inquiries and support. Email, phone, and WhatsApp available.",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
