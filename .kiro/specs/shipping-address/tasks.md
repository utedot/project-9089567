# 実装計画: 配送先住所機能（shipping-address）

## 概要

localStorageベースの住所管理（`src/mocks/addressData.ts`）をSupabase（PostgreSQL）へ移行する。
新規サービス層（`addressService.ts`）を作成し、既存コンポーネントのインポート元と非同期処理を更新する。

## タスク

- [x] 1. Supabaseテーブルのセットアップ（SQL）
  - `addresses` テーブルを作成する（`supabase_setup.sql` に追記）
  - `idx_addresses_user_id` および `idx_addresses_user_default` インデックスを作成する
  - `update_updated_at_column` トリガー関数と `addresses_updated_at` トリガーを作成する
  - RLSを有効化し、`addresses_allow_all_anon` ポリシーを設定する
  - _要件: 1.1, 8.1, 8.2_

- [x] 2. `src/services/addressService.ts` の作成
  - [x] 2.1 型定義・型変換関数の実装
    - `Address`・`AddressRow`・`AddressFormData` インターフェースを定義する
    - `fromDbRow(row: AddressRow): Address` を実装する（スネークケース → キャメルケース）
    - `toDbRow(userId, address): Omit<AddressRow, 'id' | 'created_at' | 'updated_at'>` を実装する（キャメルケース → スネークケース）
    - `prefectures` 配列を `addressData.ts` から移植する
    - _要件: 9.2, 9.3_

  - [ ]* 2.2 プロパティテスト: 型変換のラウンドトリップ（Property 7）
    - **Property 7: 型変換のラウンドトリップ**
    - `toDbRow` → `fromDbRow` で元の `Address` オブジェクトと等しいことを検証する
    - **検証: 要件 9.3**

  - [x] 2.3 `validateAddressForm` の実装
    - 氏名・郵便番号・市区町村・番地・電話番号の必須チェックを実装する
    - 郵便番号の正規表現バリデーション（`/^\d{3}-?\d{4}$/`）を実装する
    - 電話番号の正規表現バリデーション（`/^\d{2,4}-?\d{2,4}-?\d{4}$/`）を実装する
    - _要件: 7.1〜7.8_

  - [ ]* 2.4 プロパティテスト: バリデーション（Property 8）
    - **Property 8: 無効な郵便番号・電話番号のバリデーション**
    - 正規表現に一致しない任意の文字列に対してエラーが返ることを検証する
    - **検証: 要件 7.3, 7.7**

  - [x] 2.5 `getAddresses(userId)` の実装
    - `supabase.from('addresses').select('*').eq('user_id', userId)` でレコードを取得する
    - 取得結果を `fromDbRow` で変換して返す
    - エラー時は `throw new Error(error.message)` で伝播する
    - _要件: 4.1, 9.1_

  - [x] 2.6 `addAddress(userId, data)` の実装
    - 既存住所件数を確認し、10件以上なら `Error('ADDRESS_LIMIT_EXCEEDED')` をスローする
    - `data.isDefault === true` または住所が0件の場合、同ユーザーの全住所の `is_default` を `false` に更新してから INSERT する
    - INSERT 結果を `fromDbRow` で変換して返す
    - _要件: 1.1, 1.3, 1.4, 1.5_

  - [ ]* 2.7 プロパティテスト: 住所追加のラウンドトリップ（Property 1）
    - **Property 1: 住所追加のラウンドトリップ**
    - `addAddress` 後に `getAddresses` を呼ぶと追加した住所が含まれることを検証する
    - **検証: 要件 1.1, 9.3**

  - [ ]* 2.8 プロパティテスト: 最初の住所は自動的にデフォルトになる（Property 2）
    - **Property 2: 最初の住所は自動的にデフォルトになる**
    - 住所0件のユーザーが `addAddress` を呼ぶと `isDefault === true` になることを検証する
    - **検証: 要件 1.3**

  - [x] 2.9 `updateAddress(userId, id, data)` の実装
    - `data.isDefault === true` の場合、同ユーザーの全住所の `is_default` を `false` に更新してから UPDATE する
    - `.eq('id', id).eq('user_id', userId)` で所有者チェックを行う
    - UPDATE 結果を `fromDbRow` で変換して返す
    - _要件: 2.1, 2.3, 2.4_

  - [x] 2.10 `deleteAddress(userId, id)` の実装
    - `.eq('id', id).eq('user_id', userId)` で削除対象を特定する
    - 削除前に対象住所の `is_default` を確認し、`true` かつ残住所が存在する場合は先頭レコードをデフォルトに設定する
    - DELETE を実行する
    - _要件: 3.1, 3.2, 3.4_

  - [ ]* 2.11 プロパティテスト: 住所削除のラウンドトリップ（Property 4）
    - **Property 4: 住所削除のラウンドトリップ**
    - `addAddress` → `deleteAddress` 後に `getAddresses` の結果にその住所が含まれないことを検証する
    - **検証: 要件 3.1**

  - [ ]* 2.12 プロパティテスト: デフォルト住所削除後の自動再割り当て（Property 5）
    - **Property 5: デフォルト住所削除後の自動再割り当て**
    - 2件以上の住所でデフォルト住所を削除した後、残住所に必ず1件のデフォルトが存在することを検証する
    - **検証: 要件 3.2**

  - [x] 2.13 `setDefaultAddress(userId, id)` の実装
    - 同ユーザーの全住所の `is_default` を `false` に更新する
    - 対象住所の `is_default` を `true` に更新する（`.eq('id', id).eq('user_id', userId)`）
    - _要件: 5.1, 5.2_

  - [ ]* 2.14 プロパティテスト: デフォルト住所の排他性（Property 3）
    - **Property 3: デフォルト住所の排他性**
    - `addAddress`・`updateAddress`・`setDefaultAddress` のいずれかでデフォルト設定後、デフォルト住所が常に最大1件であることを検証する
    - **検証: 要件 1.4, 2.3, 5.1, 5.2**

  - [ ]* 2.15 プロパティテスト: ユーザー分離（Property 6）
    - **Property 6: ユーザー分離**
    - `getAddresses(userId)` が返す全住所の `user_id` が `userId` と一致することを検証する（モックSupabase使用）
    - **検証: 要件 4.1, 8.1, 8.3**

- [x] 3. チェックポイント — サービス層の確認
  - 全テストが通ることを確認する。疑問点があればユーザーに確認する。

- [x] 4. `src/pages/mypage/address/page.tsx` の更新
  - [x] 4.1 インポート元の変更と非同期化
    - `@/mocks/addressData` のインポートを `@/services/addressService` に変更する
    - `useAuth()` から `user` オブジェクトを取得し、`user.id` をサービス関数に渡す
    - `isLoading: boolean` と `error: string | null` の state を追加する
    - `useEffect` 内の `getAddresses` 呼び出しを `async/await` に変更し、ローディング・エラー状態を管理する
    - _要件: 4.1, 4.4, 9.4_

  - [x] 4.2 `handleSubmit` の非同期化
    - `validateAddressForm` を呼び出してバリデーションエラーがあれば中断する
    - `addAddress` / `updateAddress` を `await` で呼び出す
    - 成功後に `getAddresses` で一覧を再取得して state を更新する
    - エラー時は `setError` でエラーメッセージを表示する
    - ローディング中はボタンを無効化しスピナーを表示する
    - _要件: 1.1, 2.1, 7.8, 9.4_

  - [x] 4.3 `handleDelete`・`handleSetDefault` の非同期化
    - `deleteAddress` / `setDefaultAddress` を `await` で呼び出す
    - 成功後に `getAddresses` で一覧を再取得する
    - エラー時は `setError` でエラーメッセージを表示する
    - _要件: 3.1, 5.1_

  - [x] 4.4 住所上限チェックUIの追加
    - `addresses.length >= 10` の場合、「新規住所を追加」ボタンを無効化する
    - 上限に達した旨のメッセージを表示する
    - _要件: 1.5, 1.6_

  - [x] 4.5 デモデータ初期投入ロジックの削除
    - `isLoggedIn` 依存の `useEffect` 内にあるデモデータ投入コード（`addAddress` でサンプル住所を追加する処理）を削除する
    - _要件: 9.1_

  - [ ]* 4.6 コンポーネントテスト: AddressPage
    - ログアウト状態でログインメッセージが表示されることをテストする
    - 10件上限時に新規追加ボタンが無効化されることをテストする
    - _要件: 1.6, 4.4_

- [x] 5. `src/pages/mypage/components/ShippingModal.tsx` の更新
  - [x] 5.1 インポート元の変更と非同期化
    - `@/mocks/addressData` の `getAddresses` インポートを `@/services/addressService` に変更する
    - `useAuth()` から `user` オブジェクトを取得する
    - `useEffect` 内の `getAddresses` 呼び出しを `async/await` に変更し、`user.id` を渡す
    - _要件: 6.1, 6.2, 6.3_

  - [ ]* 5.2 コンポーネントテスト: ShippingModal
    - 住所0件時に住所登録ページへのリンクと無効化されたボタンが表示されることをテストする
    - デフォルト住所が初期選択されることをテストする
    - _要件: 6.2, 6.3, 6.4_

- [x] 6. 最終チェックポイント — 全テストの確認
  - 全テストが通ることを確認する。疑問点があればユーザーに確認する。

## 注意事項

- `*` が付いたサブタスクはオプションであり、MVP実装では省略可能
- 各タスクは対応する要件番号を参照しており、トレーサビリティを確保している
- プロパティテストは `fast-check` を使用し、最低100回のイテレーションを実行する
- Supabaseクライアントはモック化してユニットテストを実施する（実Supabaseへの接続不要）
- タスク1のSQL実行はSupabaseダッシュボードまたはCLIで手動実施する
