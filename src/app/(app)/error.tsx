"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="card" style={{ margin: 28 }}>
      <div className="card-body" style={{ padding: 32 }}>
        <span className="eyebrow">Something went wrong</span>
        <h1 className="page-title" style={{ fontSize: 28 }}>
          That action could not be completed
        </h1>
        <p className="muted" style={{ margin: "10px 0 20px", fontSize: 13 }}>
          Nothing has been lost. Try again, or return to the dashboard.
        </p>
        <div className="row wrap">
          <button type="button" className="btn btn-primary" onClick={reset}>
            Try again
          </button>
          <a href="/" className="btn btn-secondary">
            Back to dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
