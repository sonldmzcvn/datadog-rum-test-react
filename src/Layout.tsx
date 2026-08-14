import { Link, Outlet, useLocation } from "react-router-dom";
import { ErrorBoundary } from "@datadog/browser-rum-react";
import { datadogRum } from "@datadog/browser-rum";
import { useCart } from "./CartContext";
import ErrorFallback from "./ErrorFallback";

const STEPS = [
  { path: "/", label: "1. Shop" },
  { path: "/cart", label: "2. Cart" },
  { path: "/checkout", label: "3. Checkout" },
  { path: "/confirmation", label: "4. Done" },
];

export default function Layout() {
  const { count } = useCart();
  const location = useLocation();

  return (
    <div style={{ fontFamily: "system-ui", maxWidth: 720, margin: "0 auto", padding: 20 }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #eee",
          paddingBottom: 12,
          marginBottom: 20,
        }}
      >
        <Link to="/" style={{ textDecoration: "none", color: "#111", fontWeight: 700, fontSize: 20 }}>
          🛍️ Nimbus Store
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link to="/cart" style={{ textDecoration: "none", color: "#111" }}>
            Cart <span style={{ background: "#111", color: "#fff", borderRadius: 12, padding: "2px 8px", fontSize: 13 }}>{count}</span>
          </Link>
          <button
            onClick={() => {
              // Record why the session ended, then stop it. A new session will
              // start automatically on the next user interaction.
              datadogRum.addAction("session_ended", { via: "end_session_button" });
              datadogRum.stopSession();
            }}
            style={{ fontSize: 13 }}
          >
            End session
          </button>
        </div>
      </header>

      <nav style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {STEPS.map((s) => {
          const active =
            s.path === "/" ? location.pathname === "/" || location.pathname.startsWith("/product") : location.pathname === s.path;
          return (
            <span
              key={s.path}
              style={{
                fontSize: 13,
                padding: "4px 10px",
                borderRadius: 6,
                background: active ? "#111" : "#f0f0f0",
                color: active ? "#fff" : "#666",
              }}
            >
              {s.label}
            </span>
          );
        })}
      </nav>

      <ErrorBoundary fallback={ErrorFallback}>
        <Outlet />
      </ErrorBoundary>

      <footer style={{ color: "#999", fontSize: 12, marginTop: 40, borderTop: "1px solid #eee", paddingTop: 12 }}>
        Datadog RUM demo · service <code>datadog-rum-test</code> · env <code>dev</code>
      </footer>
    </div>
  );
}
