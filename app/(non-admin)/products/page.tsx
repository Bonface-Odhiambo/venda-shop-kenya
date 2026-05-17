import type { Metadata } from "next";

import { redirect } from "next/navigation";



export const metadata: Metadata = {

  title: "Products - Venda Shop Kenya | Browse Wholesale Products",

  description: "Browse our complete catalog of wholesale products. Electronics, fashion, home goods, beauty products, and more. Competitive prices and fast delivery across Kenya.",

  keywords: [

    "Venda Shop products",

    "wholesale catalog Kenya",

    "browse wholesale products",

    "product categories",

    "wholesale electronics Kenya",

    "wholesale fashion Kenya",

    "bulk products Kenya",

  ],

  openGraph: {

    title: "Browse Products - Venda Shop Kenya",

    description: "Explore our complete catalog of wholesale products at unbeatable prices.",

  },

};



export default function ProductsPage() {

  redirect("/");

}

