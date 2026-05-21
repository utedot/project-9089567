export interface Address {
  id: string;
  label: string; // e.g. "自宅", "職場"
  name: string; // 氏名
  postalCode: string; // 郵便番号
  prefecture: string; // 都道府県
  city: string; // 市区町村
  street: string; // 番地・建物名
  phone: string; // 電話番号
  isDefault: boolean;
}

export const prefectures = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県",
  "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
  "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
  "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
];

const STORAGE_KEY = "oripa-addresses";

export function getAddresses(): Address[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveAddresses(addresses: Address[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(addresses));
}

export function addAddress(address: Omit<Address, "id">): Address {
  const addresses = getAddresses();
  const newAddress: Address = {
    ...address,
    id: crypto.randomUUID(),
  };
  // If this is the first address or marked as default, update others
  if (newAddress.isDefault || addresses.length === 0) {
    addresses.forEach((a) => (a.isDefault = false));
    newAddress.isDefault = true;
  }
  addresses.push(newAddress);
  saveAddresses(addresses);
  return newAddress;
}

export function updateAddress(id: string, updates: Partial<Omit<Address, "id">>): Address | null {
  const addresses = getAddresses();
  const idx = addresses.findIndex((a) => a.id === id);
  if (idx === -1) return null;

  addresses[idx] = { ...addresses[idx], ...updates };

  // If setting as default, unset others
  if (updates.isDefault) {
    addresses.forEach((a, i) => {
      if (i !== idx) a.isDefault = false;
    });
  }

  saveAddresses(addresses);
  return addresses[idx];
}

export function deleteAddress(id: string): boolean {
  const addresses = getAddresses();
  const filtered = addresses.filter((a) => a.id !== id);
  if (filtered.length === addresses.length) return false;

  // If deleted was default, set first remaining as default
  const wasDefault = addresses.find((a) => a.id === id)?.isDefault ?? false;
  if (wasDefault && filtered.length > 0) {
    filtered[0].isDefault = true;
  }

  saveAddresses(filtered);
  return true;
}

export function setDefaultAddress(id: string) {
  const addresses = getAddresses();
  addresses.forEach((a) => {
    a.isDefault = a.id === id;
  });
  saveAddresses(addresses);
}
