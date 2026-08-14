import { Link, useNavigate } from "react-router-dom";
import { datadogRum } from "@datadog/browser-rum";
import { useCart } from "../CartContext";

export default function Cart() {
  const { items, total, count, remove } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div>
        <h1>Your cart is empty</h1>
        <Link to="/">← Continue shopping</Link>
      </div>
    );
  }

  const goToCheckout = () => {
    datadogRum.addAction("checkout_started", { itemCount: count, total });
    navigate("/checkout");
  };

  return (
    <div>
      <h1>Your cart</h1>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {items.map((i) => (
          <li
            key={i.product.id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 0",
              borderBottom: "1px solid #eee",
            }}
          >
            <span style={{ fontSize: 28, marginRight: 12 }}>{i.product.emoji}</span>
            <span style={{ flex: 1 }}>
              {i.product.name} <span style={{ color: "#999" }}>× {i.qty}</span>
            </span>
            <span style={{ width: 70, textAlign: "right" }}>${i.product.price * i.qty}</span>
            <button
              onClick={() => {
                remove(i.product.id);
                datadogRum.addAction("remove_from_cart", { productId: i.product.id });
              }}
              style={{ marginLeft: 12 }}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, fontWeight: 700, fontSize: 18 }}>
        <span>Total</span>
        <span>${total}</span>
      </div>

      <button onClick={goToCheckout} style={{ marginTop: 20, fontWeight: 600 }}>
        Proceed to checkout →
      </button>
    </div>
  );
}
