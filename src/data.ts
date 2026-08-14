export type Product = {
  id: string;
  name: string;
  price: number;
  emoji: string;
  description: string;
};

// Fake product catalog. In a real app this would come from an API.
export const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Aurora Headphones",
    price: 129,
    emoji: "🎧",
    description: "Wireless over-ear headphones with active noise cancelling.",
  },
  {
    id: "p2",
    name: "Nimbus Keyboard",
    price: 89,
    emoji: "⌨️",
    description: "Low-profile mechanical keyboard with hot-swap switches.",
  },
  {
    id: "p3",
    name: "Pulse Smartwatch",
    price: 199,
    emoji: "⌚",
    description: "Fitness and sleep tracking with a 7-day battery.",
  },
  {
    id: "p4",
    name: "Lumen Desk Lamp",
    price: 49,
    emoji: "💡",
    description: "Adjustable LED lamp with warm and cool light modes.",
  },
];

export function getProduct(id: string | undefined): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
