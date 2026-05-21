import type { CardData } from "./cardData";
import type { Address } from "./addressData";

export interface ShippingOrder {
  id: string;
  orderNumber: string;
  cards: CardData[];
  address: Address;
  status: "confirmed" | "shipping" | "delivered";
  createdAt: string;
}

const STORAGE_KEY = "oripa-orders";

export function getOrders(): ShippingOrder[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function createOrder(cards: CardData[], address: Address): ShippingOrder {
  const orders = getOrders();
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const serial = String(Math.floor(Math.random() * 9000) + 1000);
  const orderNumber = `ORD-${dateStr}-${serial}`;

  const order: ShippingOrder = {
    id: crypto.randomUUID(),
    orderNumber,
    cards,
    address,
    status: "confirmed",
    createdAt: now.toISOString(),
  };

  orders.unshift(order);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  return order;
}
