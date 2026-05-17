"use client";

import { useEffect } from "react";

/**
 * Client-side HMR error handler
 * Catches and suppresses HMR module factory errors that occur during development
 * These errors are non-critical and typically resolve on page refresh
 */
export function HMRErrorHandler() {
  useEffect(() => {
    // Suppress HMR-related errors in development
    if (process.env.NODE_ENV !== "development") return;

    const originalError = console.error;
    const originalWarn = console.warn;

    // List of error patterns to suppress
    const suppressedPatterns = [
      "module factory is not available",
      "Module.*was instantiated.*but the module factory is not available",
      "It might have been deleted in an HMR update",
      "params.otherChunks is not iterable",
      "negative time stamp",
      "Performance",
      "measure",
      "Failed to fetch",
    ];

    const shouldSuppress = (message: string) => {
      return suppressedPatterns.some((pattern) =>
        new RegExp(pattern, "i").test(message)
      );
    };

    // Override console.error
    console.error = (...args: any[]) => {
      const message = args.join(" ");
      if (!shouldSuppress(message)) {
        originalError.apply(console, args);
      }
    };

    // Override console.warn
    console.warn = (...args: any[]) => {
      const message = args.join(" ");
      if (!shouldSuppress(message)) {
        originalWarn.apply(console, args);
      }
    };

    // Global error handler for uncaught errors
    const handleError = (event: ErrorEvent) => {
      const message = event.message || event.error?.message || "";
      if (shouldSuppress(message)) {
        event.preventDefault();
        event.stopPropagation();
        return false;
      }
    };

    // Global promise rejection handler
    const handleRejection = (event: PromiseRejectionEvent) => {
      const message = event.reason?.message || String(event.reason) || "";
      if (shouldSuppress(message)) {
        event.preventDefault();
        return false;
      }
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleRejection);

    // Cleanup
    return () => {
      console.error = originalError;
      console.warn = originalWarn;
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleRejection);
    };
  }, []);

  return null;
}
