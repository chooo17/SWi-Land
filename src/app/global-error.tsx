"use client";

/**
 * Last-resort screen when the app itself crashes. Replaces Next's bare
 * "Application error" line with a way back, and shows the error text so a
 * visitor (or we, from a screenshot) can tell what broke.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#fef3d6",
          color: "#2338a6",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: 520 }}>
          <h1 style={{ fontSize: "1.5rem", margin: "0 0 0.75rem" }}>Halaman gagal dimuat</h1>
          <p style={{ margin: "0 0 1.25rem", lineHeight: 1.5 }}>
            Maaf, terjadi kesalahan. Coba muat ulang halaman.
          </p>
          <button
            onClick={() => (typeof window !== "undefined" ? window.location.reload() : reset())}
            style={{
              background: "#2338a6",
              color: "#fff",
              border: 0,
              borderRadius: 999,
              padding: "0.75rem 1.5rem",
              fontSize: "1rem",
            }}
          >
            Muat ulang
          </button>
          <pre
            style={{
              marginTop: "1.5rem",
              fontSize: "0.7rem",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              opacity: 0.7,
            }}
          >
            {`${error.name}: ${error.message}${error.digest ? ` (${error.digest})` : ""}\n${(error.stack || "").split("\n").slice(0, 6).join("\n")}`}
          </pre>
        </div>
      </body>
    </html>
  );
}
