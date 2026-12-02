"use client";

import { useEffect } from "react";

// Shown instead of a blank error page if anything on the dashboard crashes
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Dashboard error", error);
  }, [error]);

  return (
    <main className="wrap app-main">
      <div className="builder">
        <h1>Something went wrong</h1>
        <p className="sub-small">
          The submittal could not be shown. Your work is not lost; please try again. If it keeps happening, send this
          message to support: <code>{error.message || error.digest || "unknown error"}</code>
        </p>
        <div>
          <button className="btn" onClick={() => reset()}>
            Try again
          </button>
        </div>
      </div>
    </main>
  );
}
