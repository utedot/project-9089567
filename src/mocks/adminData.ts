export interface PointChargeRecord {
  id: string;
  orderNumber: string;
  userName: string;
  userEmail: string;
  packageName: string;
  points: number;
  price: number;
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  userName: string;
  userEmail: string;
  cards: Array<{
    id: string;
    name: string;
    rarity: string;
    image: string;
  }>;
  address: {
    name: string;
    postalCode: string;
    prefecture: string;
    city: string;
    street: string;
    phone: string;
  };
  status: "confirmed" | "shipped" | "delivered";
  createdAt: string;
  shippedAt?: string;
}

const CHARGE_KEY = "oripa-point-charges";
const ADMIN_ORDER_KEY = "oripa-admin-orders";

export function ensureAdminUser() {
  const usersRaw = localStorage.getItem("oripa-users");
  const users = usersRaw ? JSON.parse(usersRaw) : [];
  if (!users.some((u: { email: string }) => u.email === "admin@oripa.jp")) {
    users.push({
      id: "admin-001",
      email: "admin@oripa.jp",
      password: "admin1234",
      name: "管理者",
      createdAt: "2026-01-01T00:00:00Z",
    });
    localStorage.setItem("oripa-users", JSON.stringify(users));
  }
}

function seedAdminData() {
  // Use direct localStorage access to avoid infinite recursion
  const rawCharges = localStorage.getItem(CHARGE_KEY);
  const rawOrders = localStorage.getItem(ADMIN_ORDER_KEY);
  const charges = rawCharges ? JSON.parse(rawCharges) : [];
  const orders = rawOrders ? JSON.parse(rawOrders) : [];

  // Always ensure admin user exists regardless of demo data
  ensureAdminUser();

  if (charges.length > 0 || orders.length > 0) return;

  const seededCharges: PointChargeRecord[] = [
    { id: "chg-1", orderNumber: "CHG-20260501-1234", userName: "山田太郎", userEmail: "yamada@example.com", packageName: "3,500P (+500P ボーナス)", points: 4000, price: 3000, createdAt: "2026-05-01T09:30:00Z" },
    { id: "chg-2", orderNumber: "CHG-20260428-5678", userName: "佐藤花子", userEmail: "sato@example.com", packageName: "1,100P (+100P ボーナス)", points: 1200, price: 1000, createdAt: "2026-04-28T14:20:00Z" },
    { id: "chg-3", orderNumber: "CHG-20260425-9012", userName: "鈴木一郎", userEmail: "suzuki@example.com", packageName: "6,200P (+1,200P ボーナス)", points: 7400, price: 5000, createdAt: "2026-04-25T11:00:00Z" },
    { id: "chg-4", orderNumber: "CHG-20260420-3456", userName: "田中みどり", userEmail: "tanaka@example.com", packageName: "500P", points: 500, price: 500, createdAt: "2026-04-20T08:15:00Z" },
    { id: "chg-5", orderNumber: "CHG-20260415-7890", userName: "山田太郎", userEmail: "yamada@example.com", packageName: "13,500P (+3,500P ボーナス)", points: 17000, price: 10000, createdAt: "2026-04-15T16:45:00Z" },
  ];

  const seededOrders: AdminOrder[] = [
    {
      id: "ord-1", orderNumber: "ORD-20260501-4321", userName: "山田太郎", userEmail: "yamada@example.com",
      cards: [
        { id: "ur-001", name: "天龍皇帝", rarity: "UR", image: "https://readdy.ai/api/search-image?query=divine%20celestial%20dragon%20emperor%20fantasy%20card%20art%20golden%20aura%20epic%20rainbow%20holographic%20glowing%20magnificent%20dark%20background%20ultra%20rare%20trading%20card%20illustration&width=280&height=400&seq=card-ur1&orientation=portrait" },
        { id: "sr-001", name: "炎剣士アイギス", rarity: "SR", image: "https://readdy.ai/api/search-image?query=fire%20sword%20warrior%20knight%20orange%20flame%20armor%20epic%20fantasy%20card%20art%20super%20rare%20glowing%20sword%20dark%20background%20trading%20card%20illustration&width=280&height=400&seq=card-sr1&orientation=portrait" },
        { id: "r-001", name: "水の精霊アクア", rarity: "R", image: "https://readdy.ai/api/search-image?query=water%20spirit%20elemental%20blue%20aqua%20flowing%20hair%20beautiful%20fantasy%20card%20art%20rare%20glow%20dark%20background%20trading%20card%20illustration&width=280&height=400&seq=card-r1&orientation=portrait" },
      ],
      address: { name: "山田太郎", postalCode: "150-0001", prefecture: "東京都", city: "渋谷区", street: "神宮前1-1-1", phone: "090-1234-5678" },
      status: "confirmed", createdAt: "2026-05-01T10:00:00Z",
    },
    {
      id: "ord-2", orderNumber: "ORD-20260430-8765", userName: "佐藤花子", userEmail: "sato@example.com",
      cards: [
        { id: "sr-002", name: "氷結魔女エリス", rarity: "SR", image: "https://readdy.ai/api/search-image?query=ice%20witch%20sorceress%20blue%20crystal%20magic%20beautiful%20elegant%20fantasy%20card%20art%20super%20rare%20glowing%20dark%20background%20trading%20card%20illustration&width=280&height=400&seq=card-sr2&orientation=portrait" },
        { id: "sr-003", name: "影忍者カゲマル", rarity: "SR", image: "https://readdy.ai/api/search-image?query=shadow%20ninja%20dark%20assassin%20japanese%20style%20purple%20aura%20speed%20fantasy%20card%20art%20super%20rare%20glowing%20dark%20background%20trading%20card%20illustration&width=280&height=400&seq=card-sr3&orientation=portrait" },
        { id: "r-003", name: "毒蛇のメドゥーサ", rarity: "R", image: "https://readdy.ai/api/search-image?query=medusa%20snake%20hair%20green%20poison%20gaze%20monster%20mythology%20fantasy%20card%20art%20rare%20dark%20background%20trading%20card%20illustration&width=280&height=400&seq=card-r3&orientation=portrait" },
        { id: "n-001", name: "見習い剣士ロイ", rarity: "N", image: "https://readdy.ai/api/search-image?query=young%20beginner%20sword%20boy%20trainee%20warrior%20simple%20armor%20fantasy%20card%20art%20normal%20dark%20background%20trading%20card%20illustration&width=280&height=400&seq=card-n1&orientation=portrait" },
      ],
      address: { name: "佐藤花子", postalCode: "100-0001", prefecture: "東京都", city: "千代田区", street: "千代田1-1", phone: "080-9876-5432" },
      status: "shipped", createdAt: "2026-04-30T13:20:00Z", shippedAt: "2026-05-01T09:00:00Z",
    },
    {
      id: "ord-3", orderNumber: "ORD-20260425-1357", userName: "鈴木一郎", userEmail: "suzuki@example.com",
      cards: [
        { id: "ur-002", name: "暗黒神ルシファー", rarity: "UR", image: "https://readdy.ai/api/search-image?query=dark%20fallen%20angel%20god%20lucifer%20wings%20black%20purple%20aura%20epic%20fantasy%20card%20art%20ultra%20rare%20holographic%20glowing%20dark%20magnificent%20trading%20card%20illustration&width=280&height=400&seq=card-ur2&orientation=portrait" },
      ],
      address: { name: "鈴木一郎", postalCode: "460-0001", prefecture: "愛知県", city: "名古屋市中区", street: "栄3-3-3", phone: "070-1111-2222" },
      status: "delivered", createdAt: "2026-04-25T11:00:00Z", shippedAt: "2026-04-26T08:30:00Z",
    },
    {
      id: "ord-4", orderNumber: "ORD-20260420-2468", userName: "田中みどり", userEmail: "tanaka@example.com",
      cards: [
        { id: "r-005", name: "炎狼フェンリル", rarity: "R", image: "https://readdy.ai/api/search-image?query=fire%20wolf%20fenrir%20flame%20beast%20glowing%20red%20orange%20fantasy%20card%20art%20rare%20dark%20background%20trading%20card%20illustration&width=280&height=400&seq=card-r5&orientation=portrait" },
        { id: "n-003", name: "村の魔法使いミラ", rarity: "N", image: "https://readdy.ai/api/search-image?query=village%20witch%20girl%20simple%20magic%20staff%20purple%20robe%20fantasy%20card%20art%20normal%20dark%20background%20trading%20card%20illustration&width=280&height=400&seq=card-n3&orientation=portrait" },
      ],
      address: { name: "田中みどり", postalCode: "550-0001", prefecture: "大阪府", city: "大阪市北区", street: "梅田2-2-2", phone: "090-3333-4444" },
      status: "confirmed", createdAt: "2026-04-20T09:45:00Z",
    },
  ];

  localStorage.setItem(CHARGE_KEY, JSON.stringify(seededCharges));
  localStorage.setItem(ADMIN_ORDER_KEY, JSON.stringify(seededOrders));
}

export function getPointCharges(): PointChargeRecord[] {
  const raw = localStorage.getItem(CHARGE_KEY);
  if (!raw) {
    seedAdminData();
    const reseeded = localStorage.getItem(CHARGE_KEY);
    return reseeded ? JSON.parse(reseeded) : [];
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function addPointCharge(record: Omit<PointChargeRecord, "id" | "orderNumber" | "createdAt">): PointChargeRecord {
  const records = getPointCharges();
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const serial = String(Math.floor(Math.random() * 9000) + 1000);
  const newRecord: PointChargeRecord = {
    id: crypto.randomUUID(),
    orderNumber: `CHG-${dateStr}-${serial}`,
    ...record,
    createdAt: now.toISOString(),
  };
  records.unshift(newRecord);
  localStorage.setItem(CHARGE_KEY, JSON.stringify(records));
  return newRecord;
}

export function getAdminOrders(): AdminOrder[] {
  const raw = localStorage.getItem(ADMIN_ORDER_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function syncShippingOrders(): AdminOrder[] {
  const raw = localStorage.getItem("oripa-orders");
  const existing = getAdminOrders();
  if (!raw) return existing;

  try {
    const shippingOrders = JSON.parse(raw) as Array<{
      id: string;
      orderNumber: string;
      cards: AdminOrder["cards"];
      address: AdminOrder["address"];
      status: string;
      createdAt: string;
    }>;

    // Only add orders we don't have yet
    for (const order of shippingOrders) {
      if (!existing.find((o) => o.id === order.id)) {
        existing.push({
          id: order.id,
          orderNumber: order.orderNumber,
          userName: order.address.name || "不明",
          userEmail: "-",
          cards: order.cards,
          address: order.address,
          status: order.status === "shipping" ? "shipped" : "confirmed",
          createdAt: order.createdAt,
        });
      }
    }
    localStorage.setItem(ADMIN_ORDER_KEY, JSON.stringify(existing));
    return existing;
  } catch {
    return existing;
  }
}

export function updateOrderStatus(id: string, status: AdminOrder["status"], shippedAt?: string): AdminOrder | null {
  const orders = getAdminOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;

  orders[idx] = { ...orders[idx], status, ...(shippedAt ? { shippedAt } : {}) };
  localStorage.setItem(ADMIN_ORDER_KEY, JSON.stringify(orders));
  return orders[idx];
}

export function deleteOrder(id: string): boolean {
  const orders = getAdminOrders();
  const filtered = orders.filter((o) => o.id !== id);
  if (filtered.length === orders.length) return false;
  localStorage.setItem(ADMIN_ORDER_KEY, JSON.stringify(filtered));
  return true;
}

export function getRevenueSummary() {
  const charges = getPointCharges();
  const orders = syncShippingOrders();

  const totalRevenue = charges.reduce((sum, c) => sum + c.price, 0);
  const totalCharges = charges.length;
  const totalOrders = orders.length;
  const shippedOrders = orders.filter((o) => o.status === "shipped" || o.status === "delivered").length;
  const pendingOrders = orders.filter((o) => o.status === "confirmed").length;

  const today = new Date().toISOString().slice(0, 10);
  const todayRevenue = charges
    .filter((c) => c.createdAt.startsWith(today))
    .reduce((sum, c) => sum + c.price, 0);

  // Group by month for chart
  const monthlyRevenue: Record<string, number> = {};
  charges.forEach((c) => {
    const month = c.createdAt.slice(0, 7);
    monthlyRevenue[month] = (monthlyRevenue[month] || 0) + c.price;
  });

  return {
    totalRevenue,
    totalCharges,
    totalOrders,
    shippedOrders,
    pendingOrders,
    todayRevenue,
    monthlyRevenue,
  };
}