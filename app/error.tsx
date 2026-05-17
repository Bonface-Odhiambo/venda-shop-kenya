"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Suppress expected errors that are handled gracefully
    const suppressedErrors = [
      "Failed to fetch",
      "negative time stamp",
      "Performance",
      "measure",
      "module factory is not available",
      "Module.*was instantiated.*but the module factory is not available",
      "It might have been deleted in an HMR update",
      "params.otherChunks is not iterable",
    ];
    
    const shouldSuppress = suppressedErrors.some(msg => 
      error.message?.includes(msg) || error.toString().includes(msg) || new RegExp(msg, 'i').test(error.toString())
    );
    
    if (!shouldSuppress) {
      console.error("Global error:", error);
    }
  }, [error]);

  // Don't show error UI for non-critical errors
  const suppressedErrors = [
    "Failed to fetch",
    "negative time stamp",
    "Performance",
    "measure",
    "module factory is not available",
    "Module.*was instantiated.*but the module factory is not available",
    "It might have been deleted in an HMR update",
    "params.otherChunks is not iterable",
  ];
  
  const shouldSuppress = suppressedErrors.some(msg => 
    error.message?.includes(msg) || error.toString().includes(msg) || new RegExp(msg, 'i').test(error.toString())
  );
  
  if (shouldSuppress) {
    return null;
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Something went wrong!</h2>
        <p className="text-gray-600 mb-6">{error.message}</p>
        <Button onClick={() => reset()}>Try again</Button>
      </div>
    </div>
  );
}
