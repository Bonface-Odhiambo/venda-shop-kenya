import React, { ReactNode, Suspense } from "react";
import Header from "./_components/header";
import FloatingCartDisplayButton from "./_components/floating-cart-display-button";
import WhatsAppButton from "./_components/whatsapp-button";
import Footer from "./_components/footer";
import { AdminRegistrationBanner } from "@/components/admin-registration-banner";

type Props = {
  children: ReactNode;
};

export default function NonAdminHeader({ children }: Props) {
  return (
    <div className="min-h-screen flex flex-col">
      <AdminRegistrationBanner />
      <Header />
      <Suspense fallback={null}>
        <FloatingCartDisplayButton />
      </Suspense>
      <Suspense fallback={null}>
        <WhatsAppButton />
      </Suspense>
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
}
