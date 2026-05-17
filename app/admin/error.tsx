"use client";

import { useEffect } from "react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // This will appear in your hosting logs (Vercel/Render/etc.)
    console.error("ADMIN ERROR:", error);
  }, [error]);

  return (
    <div style={{ padding: 24 }}>
      <h2>Admin page crashed</h2>
      <p>
        Digest: <code>{error.digest ?? "no digest"}</code>
      </p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
