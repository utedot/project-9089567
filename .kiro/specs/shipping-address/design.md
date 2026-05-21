# 設計書: 配送先住所機能（shipping-address）

## 概要

本設計書は、`src/mocks/addressData.ts` のlocalStorageベース実装をSupabase（PostgreSQL）へ移行し、配送先住所のCRUD操作をサーバーサイドで永続化するための技術設計を定義します。

### 設計方針

- **Supabase Auth は使用しない**: 認証はlocalStorageベースの `AuthContext` で管理し、`user.id`（UUID文字列）をSupabaseクエリの `user_id` フィルタとして使用する
- **RLSはユーザーIDベース**: `auth.uid()` の代わりに、アプリ側で `user_id` フィルタを明示的に付与し、RLSはサービスロールキーを使わない匿名キーでの操作を前提とする
- **型互換性の維持**: 既存の `Address` 型（キャメルケース）を維持し、DB行（スネークケース）との変換はサービス層で吸収する
- **非同期化**: 全サービス関数を `Promise` を返す非同期関数に変更する

> **注意**: 本プロジェクトはSupabase Authを使用しないため、RLSポリシーで `auth.uid()` を使った行レベルの自動フィルタリングは機能しません。代わりに、アプリ側で `user_id` を明示的にフィルタ条件として付与し、RLSはanon keyによる全テーブルアクセスを制限するシンプルなポリシーとします。

---

## アーキテクチャ

```mermaid
graph TD
    subgraph "フロントエンド (React SPA)"
        AC[AuthContext<br/>user.id を提供]
        AP[AddressPage<br/>src/pages/mypage/address/page.tsx]
        SM[ShippingModal<br/>src/pages/mypage/components/ShippingModal.tsx]
        AS[AddressService<br/>src/services/addressService.ts]
        V[Validator<br/>src/services/addressService.ts]
    end

    subgraph "Supabase"
        SB[supabase client<br/>src/lib/supabase.ts]
        DB[(addresses テーブル<br/>PostgreSQL)]
        RLS[RLS ポリシー]
    end

    AC -->|user.id| AP
    AC -->|user.id| SM
    AP -->|CRUD 呼び出し| AS
    SM -->|getAddresses 呼び出し| AS
    AS -->|SQL クエリ| SB
    SB -->|anon key| RLS
    RLS --> DB
    V -->|バリデーション結果| AP
```

### データフロー

```
ユーザー操作
  → コンポーネント (AddressPage / ShippingModal)
    → バリデーション (validateAddressForm)
      → AddressService (getAddresses / addAddress / updateAddress / deleteAddress / setDefaultAddress)
        → supabase クライアント
          → Supabase PostgreSQL (addresses テーブル)
        ← { data, error }
      ← Address[] | Address | null
    ← 成功 / エラー
  ← UI 更新 / エラーメッセージ表示
```

---

## コンポーネントと インターフェース

### サービス層: `src/services/addressService.ts`

既存の `src/mocks/addressData.ts` を置き換える新しいサービスファイル。全関数は非同期（`Promise` を返す）。

```typescript
// 公開インターフェース
export async function getAddresses(userId: string): Promise<Address[]>
export async function addAddress(userId: string, data: Omit<Address, 'id'>): Promise<Address>
export async function updateAddress(userId: string, id: string, data: Partial<Omit<Address, 'id'>>): Promise<Address>
export async function deleteAddress(userId: string, id: string): Promise<void>
export async function setDefaultAddress(userId: string, id: string): Promise<void>

// バリデーション（同期）
export function validateAddressForm(form: AddressFormData): Record<string, string>

// 型変換（内部使用）
function toDbRow(userId: string, address: Omit<Address, 'id'>): AddressRow
function fromDbRow(row: AddressRow): Address
```

### コンポーネント変更点

| コンポーネント | 変更内容 |
|---|---|
| `src/pages/mypage/address/page.tsx` | `@/mocks/addressData` のインポートを `@/services/addressService` に変更。全操作を `async/await` に変更。`useAuth()` から `user.id` を取得してサービスに渡す。ローディング・エラー状態を追加。 |
| `src/pages/mypage/components/ShippingModal.tsx` | `getAddresses` のインポート元を変更。`useEffect` 内を非同期化。`useAuth()` から `user.id` を取得。 |

### 新規ファイル

| ファイル | 役割 |
|---|---|
| `src/services/addressService.ts` | Supabaseを使ったCRUD操作・バリデーション・型変換 |

---

## データモデル

### Supabase テーブル定義

```sql
-- addresses テーブル
CREATE TABLE IF NOT EXISTS public.addresses (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     TEXT        NOT NULL,           -- AuthContext の user.id (UUID文字列)
  label       TEXT        NOT NULL DEFAULT '住所',
  name        TEXT        NOT NULL,
  postal_code TEXT        NOT NULL,
  prefecture  TEXT        NOT NULL,
  city        TEXT        NOT NULL,
  street      TEXT        NOT NULL,
  phone       TEXT        NOT NULL,
  is_default  BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON public.addresses (user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_user_default ON public.addresses (user_id, is_default);

-- updated_at 自動更新トリガー
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER addresses_updated_at
  BEFORE UPDATE ON public.addresses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
```

### RLS ポリシー

Supabase Auth を使用しないため、RLS は anon key によるアクセスを全て許可し、アクセス制御はアプリ側の `user_id` フィルタで行います。

```sql
-- RLS を有効化
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;

-- anon key からの全操作を許可（アクセス制御はアプリ側で実施）
CREATE POLICY "addresses_allow_all_anon" ON public.addresses
  FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);
```

> **設計判断**: Supabase Auth を使用しないため `auth.uid()` は常に `null` を返します。そのため、RLS でユーザーIDによる行レベルフィルタリングを実装することができません。代わりに、AddressService の全クエリに `.eq('user_id', userId)` を明示的に付与することでアクセス制御を実現します。将来的に Supabase Auth へ移行する場合は、RLS ポリシーを `auth.uid()::text = user_id` に変更するだけで対応できます。

### 型定義

```typescript
// フロントエンド型（既存の Address 型を維持）
export interface Address {
  id: string;
  label: string;       // 例: "自宅", "職場"
  name: string;        // 氏名
  postalCode: string;  // 郵便番号
  prefecture: string;  // 都道府県
  city: string;        // 市区町村
  street: string;      // 番地・建物名
  phone: string;       // 電話番号
  isDefault: boolean;
}

// DB 行型（スネークケース）
export interface AddressRow {
  id: string;
  user_id: string;
  label: string;
  name: string;
  postal_code: string;
  prefecture: string;
  city: string;
  street: string;
  phone: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

// フォームデータ型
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
```

### 型変換関数

```typescript
// DB行 → フロントエンド型
function fromDbRow(row: AddressRow): Address {
  return {
    id: row.id,
    label: row.label,
    name: row.name,
    postalCode: row.postal_code,
    prefecture: row.prefecture,
    city: row.city,
    street: row.street,
    phone: row.phone,
    isDefault: row.is_default,
  };
}

// フロントエンド型 → DB行（INSERT/UPDATE用）
function toDbRow(userId: string, address: Omit<Address, 'id'>): Omit<AddressRow, 'id' | 'created_at' | 'updated_at'> {
  return {
    user_id: userId,
    label: address.label,
    name: address.name,
    postal_code: address.postalCode,
    prefecture: address.prefecture,
    city: address.city,
    street: address.street,
    phone: address.phone,
    is_default: address.isDefault,
  };
}
```

### デフォルト住所の排他制御

デフォルト住所の排他制御はアプリ側（AddressService）で実装します。

**方針**: `setDefaultAddress` および `addAddress`/`updateAddress` でデフォルトを設定する際、同一 `user_id` の全住所の `is_default` を `false` に更新してから、対象住所を `true` に設定します。

```typescript
// デフォルト設定の実装パターン
async function setDefaultAddress(userId: string, id: string): Promise<void> {
  // 1. 同ユーザーの全住所のデフォルトを解除
  await supabase
    .from('addresses')
    .update({ is_default: false })
    .eq('user_id', userId);

  // 2. 対象住所をデフォルトに設定
  await supabase
    .from('addresses')
    .update({ is_default: true })
    .eq('id', id)
    .eq('user_id', userId);
}
```

> **設計判断**: DBトリガーによる排他制御も検討しましたが、Supabase Auth を使用しないため `auth.uid()` が使えず、トリガー内でユーザーIDを特定できません。アプリ側での2ステップ更新を採用します。競合状態（同時更新）のリスクは、このアプリの使用規模では許容範囲とします。

---

## 正確性プロパティ

*プロパティとは、システムの全ての有効な実行において成立すべき特性または振る舞いのことです。プロパティは人間が読める仕様と機械で検証可能な正確性保証の橋渡しをします。*

### プロパティ 1: 住所追加のラウンドトリップ

*任意の* 有効な住所データに対して、`addAddress` で追加した後に `getAddresses` を呼び出すと、追加した住所が結果に含まれる。

**検証: 要件 1.1, 9.3**

### プロパティ 2: 最初の住所は自動的にデフォルトになる

*任意の* 有効な住所データに対して、住所が0件のユーザーが `addAddress` を呼び出すと、追加された住所の `isDefault` は必ず `true` になる。

**検証: 要件 1.3**

### プロパティ 3: デフォルト住所の排他性

*任意の* 住所リストを持つユーザーに対して、`addAddress`・`updateAddress`・`setDefaultAddress` のいずれかで `isDefault: true` を設定した後、`getAddresses` で取得した住所リストの中でデフォルト住所は常に最大1件である。

**検証: 要件 1.4, 2.3, 5.1, 5.2**

### プロパティ 4: 住所削除のラウンドトリップ

*任意の* 住所に対して、`addAddress` で追加してから `deleteAddress` で削除すると、`getAddresses` の結果にその住所が含まれない。

**検証: 要件 3.1**

### プロパティ 5: デフォルト住所削除後の自動再割り当て

*任意の* 2件以上の住所リストを持つユーザーに対して、デフォルト住所を `deleteAddress` で削除した後、`getAddresses` で取得した残りの住所リストの中に必ず1件のデフォルト住所が存在する。

**検証: 要件 3.2**

### プロパティ 6: ユーザー分離

*任意の* ユーザーIDに対して、`getAddresses(userId)` が返す全住所の `user_id` は `userId` と一致する（他ユーザーの住所が混入しない）。

**検証: 要件 4.1, 8.1, 8.3**

### プロパティ 7: 型変換のラウンドトリップ

*任意の* `Address` オブジェクトに対して、`toDbRow()` で変換してから `fromDbRow()` で戻すと、元のオブジェクトと等しい（スネークケース ↔ キャメルケース変換の正確性）。

**検証: 要件 9.3**

### プロパティ 8: 無効な郵便番号・電話番号のバリデーション

*任意の* `/^\d{3}-?\d{4}$/` パターンに一致しない郵便番号文字列に対して、`validateAddressForm` はエラーを返す。同様に、*任意の* `/^\d{2,4}-?\d{2,4}-?\d{4}$/` パターンに一致しない電話番号文字列に対して、`validateAddressForm` はエラーを返す。

**検証: 要件 7.3, 7.7**

### プロパティ 9: バリデーションエラー時の送信阻止

*任意の* バリデーションエラーを含むフォームデータに対して、`handleSubmit` を呼び出してもSupabaseへの書き込み（insert/update）は実行されない。

**検証: 要件 7.8**

---

## エラーハンドリング

### エラーの種類と対応

| エラー種別 | 発生箇所 | 対応方針 |
|---|---|---|
| バリデーションエラー | `validateAddressForm` | フィールドごとのエラーメッセージを `errors` stateに格納し、フォーム下部に表示 |
| Supabase クエリエラー | `AddressService` 各関数 | `throw new Error(error.message)` でエラーを上位に伝播 |
| ネットワークエラー | `AddressService` 各関数 | 同上 |
| 住所上限エラー | `addAddress` | `Error('ADDRESS_LIMIT_EXCEEDED')` をスロー |
| 未認証エラー | コンポーネント | `useAuth()` の `isLoggedIn` で事前チェック |

### コンポーネント側のエラー処理

```typescript
// AddressPage でのエラーハンドリングパターン
const [error, setError] = useState<string | null>(null);
const [isLoading, setIsLoading] = useState(false);

const handleSubmit = async () => {
  const validationErrors = validateAddressForm(form);
  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    return;
  }
  
  setIsLoading(true);
  setError(null);
  try {
    if (mode === 'create') {
      await addAddress(user.id, formData);
    } else {
      await updateAddress(user.id, editingId!, formData);
    }
    const updated = await getAddresses(user.id);
    setAddresses(updated);
    setMode('list');
  } catch (err) {
    setError(err instanceof Error ? err.message : '操作に失敗しました');
  } finally {
    setIsLoading(false);
  }
};
```

### エラーメッセージの表示

- フォームフィールドエラー: 各フィールド直下に赤字で表示（既存UIを維持）
- サービスエラー: フォーム上部にエラーバナーとして表示
- ローディング中: ボタンを無効化し、スピナーを表示

---

## テスト戦略

### テストアプローチ

本機能はSupabaseへのI/Oを伴うため、テストは以下の2層に分けます。

1. **ユニットテスト（モックベース）**: 型変換・バリデーション・サービス関数のロジックをSupabaseクライアントをモック化してテスト
2. **統合テスト**: 実際のSupabaseに対してRLSポリシーとCRUD操作を確認

### プロパティベーステスト

プロパティベーステストには **[fast-check](https://github.com/dubzzz/fast-check)** を使用します。各プロパティテストは最低100回のイテレーションを実行します。

#### テスト対象プロパティと実装方針

**プロパティ 1: 住所追加のラウンドトリップ**
```typescript
// Feature: shipping-address, Property 1: 住所追加のラウンドトリップ
fc.assert(fc.asyncProperty(
  arbitraryAddress(),
  async (addressData) => {
    const mockSupabase = createMockSupabase();
    const added = await addAddress(userId, addressData, mockSupabase);
    const list = await getAddresses(userId, mockSupabase);
    return list.some(a => a.id === added.id && a.name === addressData.name);
  }
), { numRuns: 100 });
```

**プロパティ 3: デフォルト住所の排他性**
```typescript
// Feature: shipping-address, Property 3: デフォルト住所の排他性
fc.assert(fc.asyncProperty(
  fc.array(arbitraryAddress(), { minLength: 1, maxLength: 9 }),
  arbitraryAddress(),
  async (existingAddresses, newAddress) => {
    const mockSupabase = createMockSupabase(existingAddresses);
    await addAddress(userId, { ...newAddress, isDefault: true }, mockSupabase);
    const list = await getAddresses(userId, mockSupabase);
    const defaultCount = list.filter(a => a.isDefault).length;
    return defaultCount <= 1;
  }
), { numRuns: 100 });
```

**プロパティ 7: 型変換のラウンドトリップ**
```typescript
// Feature: shipping-address, Property 7: 型変換のラウンドトリップ
fc.assert(fc.property(
  arbitraryAddress(),
  (address) => {
    const row = toDbRow('user-123', address);
    const restored = fromDbRow({ ...row, id: address.id, created_at: '', updated_at: '' });
    return (
      restored.label === address.label &&
      restored.name === address.name &&
      restored.postalCode === address.postalCode &&
      restored.prefecture === address.prefecture &&
      restored.city === address.city &&
      restored.street === address.street &&
      restored.phone === address.phone &&
      restored.isDefault === address.isDefault
    );
  }
), { numRuns: 100 });
```

**プロパティ 8: 無効な郵便番号・電話番号のバリデーション**
```typescript
// Feature: shipping-address, Property 8: 無効な郵便番号のバリデーション
fc.assert(fc.property(
  fc.string().filter(s => !/^\d{3}-?\d{4}$/.test(s.replace(/\s/g, '')) && s.length > 0),
  (invalidPostalCode) => {
    const errors = validateAddressForm({ ...validBaseForm, postalCode: invalidPostalCode });
    return 'postalCode' in errors;
  }
), { numRuns: 100 });
```

### ユニットテスト（例ベース）

- `validateAddressForm`: 各フィールドの空文字列エラーメッセージを確認
- `AddressPage`: ログアウト状態でのログインメッセージ表示
- `AddressPage`: 10件上限時のボタン無効化
- `ShippingModal`: 住所0件時のリンク表示とボタン無効化
- `ShippingModal`: デフォルト住所の初期選択

### 統合テスト

- RLSポリシー: 別ユーザーの住所へのアクセス拒否
- RLSポリシー: 未認証アクセスの拒否
- CRUD操作: 実際のSupabaseに対するend-to-endフロー

### テストファイル構成

```
src/
  services/
    addressService.ts
    __tests__/
      addressService.test.ts      # ユニット + プロパティテスト
      addressService.integration.test.ts  # 統合テスト（実Supabase）
  pages/mypage/
    address/__tests__/
      page.test.tsx               # コンポーネントテスト
    components/__tests__/
      ShippingModal.test.tsx      # コンポーネントテスト
```
