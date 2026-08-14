import { RouterProvider } from "react-router-dom";
// IMPORTANT: import createBrowserRouter from the Datadog re-export, not from
// react-router-dom. This is what makes the React plugin emit a new RUM view
// on every route change.
import { createBrowserRouter } from "@datadog/browser-rum-react/react-router-v6";

import { CartProvider } from "./CartContext";
import Layout from "./Layout";
import Home from "./pages/Home";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Confirmation from "./pages/Confirmation";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "product/:id", element: <Product /> },
      { path: "cart", element: <Cart /> },
      { path: "checkout", element: <Checkout /> },
      { path: "confirmation", element: <Confirmation /> },
    ],
  },
]);

export default function App() {
  return (
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>
  );
}
