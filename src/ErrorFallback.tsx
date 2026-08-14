import type { ErrorBoundaryFallback } from "@datadog/browser-rum-react";

// Rendered when a React render error is caught. The error is automatically
// reported to Datadog RUM by the ErrorBoundary before this shows.
const ErrorFallback: ErrorBoundaryFallback = ({ resetError, error }) => {
  return (
    <div style={{ padding: 24, border: "1px solid #f0c0c0", borderRadius: 12, background: "#fff5f5" }}>
      <h2 style={{ marginTop: 0, color: "#c0392b" }}>Oops, something went wrong</h2>
      <p style={{ color: "#666" }}>
        <strong>{String(error)}</strong>
      </p>
      <button onClick={resetError} style={{ fontWeight: 600 }}>
        Retry
      </button>
    </div>
  );
};

export default ErrorFallback;
