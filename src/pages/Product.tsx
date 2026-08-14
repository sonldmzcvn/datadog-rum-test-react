import { useNavigate, useParams, Link } from "react-router-dom";
import { datadogRum } from "@datadog/browser-rum";
import { getProduct } from "../data";
import { useCart } from "../CartContext";

export default function Product() {
  const { id } = useParams();
  const product = getProduct(id);
  const { add } = useCart();
  const navigate = useNavigate();

  if (!product) {
    // Report a real error to RUM when someone lands on a missing product.
    datadogRum.addError(new Error(`Product not found: ${id}`), { productId: id });
    return (
      <div>
        <h1>Product not found</h1>
        <Link to="/">← Back to shop</Link>
      </div>
    );
  }

  const handleAdd = (goToCart: boolean) => {
    add(product);
    datadogRum.addAction("add_to_cart", {
      productId: product.id,
      name: product.name,
      price: product.price,
    });
    if (goToCart) navigate("/cart");
  };

  return (
    <div>
      <Link to="/" style={{ color: "#666", fontSize: 14 }}>← Back to shop</Link>
      <div style={{ display: "flex", gap: 24, marginTop: 16, alignItems: "center" }}>
        <div style={{ fontSize: 96 }}>{product.emoji}</div>
        <div>
          <h1 style={{ margin: "0 0 8px" }}>{product.name}</h1>
          <p style={{ color: "#666", maxWidth: 360 }}>{product.description}</p>
          <div style={{ fontSize: 24, fontWeight: 700, margin: "12px 0" }}>${product.price}</div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => handleAdd(false)}>Add to cart</button>
            <button onClick={() => handleAdd(true)} style={{ fontWeight: 600 }}>
              Buy now →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
