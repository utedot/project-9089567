const API_BASE = "http://localhost:4000/api";

// =============================================
// 型定義
// =============================================

/** フロントエンド型（既存の Address 型と互換） */
export interface Address {
  id: string;
  label: string;
  name: string;
  postalCode: string;
  prefecture: string;
  city: string;
  street: string;
  phone: string;
  isDefault: boolean;
}

/** フォームデータ型 */
export interface AddressFormData {
  label: string;
  name: string;
  postalCode: string;
  prefecture: string;
  city: string;
  street: string;
  phone: string;
  isDefault: boolean;
}

// =============================================
// 都道府県リスト
// =============================================
export const prefectures = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県",
  "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
  "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
  "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
];

// =============================================
// バリデーション
// =============================================

/** 住所フォームのバリデーション（同期） */
export function validateAddressForm(
  form: AddressFormData
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!form.name.trim()) {
    errors.name = "氏名を入力してください";
  }

  if (!form.postalCode.trim()) {
    errors.postalCode = "郵便番号を入力してください";
  } else if (!/^\d{3}-?\d{4}$/.test(form.postalCode.replace(/\s/g, ""))) {
    errors.postalCode = "正しい郵便番号を入力してください（例: 123-4567）";
  }

  if (!form.city.trim()) {
    errors.city = "市区町村を入力してください";
  }

  if (!form.street.trim()) {
    errors.street = "番地・建物名を入力してください";
  }

  if (!form.phone.trim()) {
    errors.phone = "電話番号を入力してください";
  } else if (
    !/^\d{2,4}-?\d{2,4}-?\d{4}$/.test(form.phone.replace(/\s/g, ""))
  ) {
    errors.phone = "正しい電話番号を入力してください";
  }

  return errors;
}

// =============================================
// API ヘルパー
// =============================================

function getToken(): string | null {
  return localStorage.getItem("oripa-token");
}

async function fetchAPI(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  return fetch(`${API_BASE}${path}`, { ...options, headers });
}

// =============================================
// CRUD 操作
// =============================================

/** ユーザーの全住所を取得する */
export async function getAddresses(): Promise<Address[]> {
  const res = await fetchAPI("/addresses");
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error ?? "住所の取得に失敗しました");
  }
  return res.json();
}

/** 住所を新規追加する */
export async function addAddress(addressData: Omit<Address, "id">): Promise<Address> {
  const res = await fetchAPI("/addresses", {
    method: "POST",
    body: JSON.stringify(addressData),
  });
  if (!res.ok) {
    const data = await res.json();
    if (data.error === "ADDRESS_LIMIT_EXCEEDED") {
      throw new Error("ADDRESS_LIMIT_EXCEEDED");
    }
    throw new Error(data.error ?? "住所の追加に失敗しました");
  }
  return res.json();
}

/** 住所を更新する */
export async function updateAddress(
  id: string,
  addressData: Partial<Omit<Address, "id">>
): Promise<Address> {
  const res = await fetchAPI(`/addresses/${id}`, {
    method: "PUT",
    body: JSON.stringify(addressData),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error ?? "住所の更新に失敗しました");
  }
  return res.json();
}

/** 住所を削除する */
export async function deleteAddress(id: string): Promise<void> {
  const res = await fetchAPI(`/addresses/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error ?? "住所の削除に失敗しました");
  }
}

/** デフォルト住所を設定する */
export async function setDefaultAddress(id: string): Promise<void> {
  const res = await fetchAPI(`/addresses/${id}/default`, { method: "PATCH" });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error ?? "デフォルト設定に失敗しました");
  }
}
