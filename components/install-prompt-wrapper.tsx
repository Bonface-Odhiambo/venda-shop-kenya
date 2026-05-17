"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { InstallPromptErrorBoundary } from "./install-prompt-error-boundary";

const InstallPrompt = dynamic(
  () => import("./install-prompt").then((mod) => mod.InstallPrompt),
  { 
    ssr: false,
    loading: () => null,
  }
);

export function InstallPromptWrapper() {
  const pathname = usePathname();
  
  // Don't show install prompt on admin pages to avoid bundling conflicts
  if (pathname?.startsWith("/admin")) {
    return null;
  }
  
  return (
    <InstallPromptErrorBoundary>
      <InstallPrompt />
    </InstallPromptErrorBoundary>
  );
}
