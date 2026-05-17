import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us - Venda Shop Kenya | Wholesale Products",
  description: "Learn about Venda Shop Kenya, your trusted wholesale partner. We offer quality products, competitive prices, and fast delivery across Nairobi, Mombasa, and Kisumu. Owned by Venda Sales Limited.",
  keywords: [
    "about Venda Shop",
    "Venda Shop Kenya",
    "wholesale company Kenya",
    "Venda Sales Limited",
    "wholesale Nairobi",
    "bulk buying Kenya",
    "wholesale distributor",
  ],
  openGraph: {
    title: "About Venda Shop - Your Trusted Wholesale Partner in Kenya",
    description: "Quality wholesale products with fast delivery across Kenya. Learn about our mission and values.",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
