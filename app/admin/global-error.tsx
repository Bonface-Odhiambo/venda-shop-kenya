"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body style={{ padding: 24 }}>
        <h2>Global admin crash</h2>
        <p>
          Digest: <code>{error.digest ?? "no digest"}</code>
        </p>
        <button onClick={() => reset()}>Try again</button>
      </body>
    </html>
  );
}
