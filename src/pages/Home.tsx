import { useEffect } from "react";
import { Link } from "react-router-dom";
import { datadogRum } from "@datadog/browser-rum";
import { PRODUCTS } from "../data";

export default function Home() {
  // Simulate loading the catalog from an API so RUM captures a Resource.
  useEffect(() => {
    datadogRum.addAction("catalog_viewed", { productCount: PRODUCTS.length });
    fetch("https://httpbin.org/get?catalog=nimbus-store").catch(() => {
      /* network errors are auto-captured by RUM */
    });
  }, []);

  return (
    <div>
      <h1>Featured products</h1>
      <p style={{ color: "#666" }}>Pick a product to start the checkout flow.</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
        {PRODUCTS.map((p) => (
          <Link
            key={p.id}
            to={`/product/${p.id}`}
            onClick={() => datadogRum.addAction("product_card_clicked", { productId: p.id, name: p.name })}
            style={{
              textDecoration: "none",
              color: "#111",
              border: "1px solid #eee",
              borderRadius: 12,
              padding: 16,
              display: "block",
            }}
          >
            <div style={{ fontSize: 40 }}>{p.emoji}</div>
            <div style={{ fontWeight: 600, marginTop: 8 }}>{p.name}</div>
            <div style={{ color: "#666", fontSize: 14 }}>${p.price}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
