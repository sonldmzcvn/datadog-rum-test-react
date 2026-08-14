import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { datadogRum } from "@datadog/browser-rum";

type OrderState = { orderId?: string; total?: number };

export default function Confirmation() {
  const { state } = useLocation();
  const order = (state as OrderState) || {};

  useEffect(() => {
    datadogRum.addAction("confirmation_viewed", {
      orderId: order.orderId ?? "unknown",
      total: order.total ?? 0,
    });
  }, [order.orderId, order.total]);

  return (
    <div style={{ textAlign: "center", padding: "40px 0" }}>
      <div style={{ fontSize: 64 }}>✅</div>
      <h1>Order confirmed</h1>
      {order.orderId ? (
        <p style={{ color: "#666" }}>
          Order <strong>{order.orderId}</strong> · total <strong>${order.total}</strong>
        </p>
      ) : (
        <p style={{ color: "#666" }}>Thanks for your purchase.</p>
      )}
      <Link to="/" style={{ display: "inline-block", marginTop: 16 }}>
        ← Back to shop
      </Link>
    </div>
  );
}
