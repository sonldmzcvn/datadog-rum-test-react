import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { datadogRum } from "@datadog/browser-rum";
import { useCart } from "../CartContext";

export default function Checkout() {
  const { items, total, count, clear } = useCart();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [card, setCard] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div>
        <h1>Nothing to check out</h1>
        <Link to="/">← Back to shop</Link>
      </div>
    );
  }

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Simple validation. A failed payment is a meaningful RUM error to monitor.
    const digits = card.replace(/\s/g, "");
    if (!name.trim() || digits.length < 16) {
      const msg = "Invalid payment details (name required, card must be 16 digits)";
      setError(msg);
      datadogRum.addError(new Error(msg), { step: "checkout_validation" });
      datadogRum.addAction("checkout_failed", { reason: "validation" });
      return;
    }

    setSubmitting(true);
    datadogRum.addAction("payment_submitted", { total, itemCount: count });

    try {
      // Simulate a payment API call so RUM records the resource + timing.
      await fetch("https://httpbin.org/delay/1");

      const orderId = `ORD-${Date.now().toString().slice(-6)}`;
      datadogRum.addAction("purchase_completed", { orderId, total, itemCount: count });
      clear();
      navigate("/confirmation", { state: { orderId, total } });
    } catch (err) {
      setError("Payment failed, please try again.");
      datadogRum.addError(err, { step: "payment_request" });
      datadogRum.addAction("checkout_failed", { reason: "payment_error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>Checkout</h1>
      <p style={{ color: "#666" }}>
        {count} item(s) · total <strong>${total}</strong>
      </p>

      <form onSubmit={handlePay} style={{ display: "grid", gap: 12, maxWidth: 360, marginTop: 16 }}>
        <label style={{ display: "grid", gap: 4 }}>
          <span style={{ fontSize: 14 }}>Full name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
        </label>
        <label style={{ display: "grid", gap: 4 }}>
          <span style={{ fontSize: 14 }}>Card number</span>
          <input
            value={card}
            onChange={(e) => setCard(e.target.value)}
            placeholder="4242 4242 4242 4242"
            inputMode="numeric"
          />
          <span style={{ fontSize: 12, color: "#999" }}>Tip: use fewer than 16 digits to trigger a RUM error.</span>
        </label>

        {error && <div style={{ color: "#c0392b", fontSize: 14 }}>{error}</div>}

        <button type="submit" disabled={submitting} style={{ fontWeight: 600 }}>
          {submitting ? "Processing…" : `Pay $${total}`}
        </button>
      </form>
    </div>
  );
}
