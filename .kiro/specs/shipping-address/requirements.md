# 要件定義書

## はじめに

本機能は、ECサイト（オリパ/ガチャカードサイト）における配送先住所管理機能をlocalStorageベースの実装からSupabase（PostgreSQL）へ移行するものです。ログインユーザーが複数の配送先住所を登録・管理し、注文時に登録済み住所を選択できるようにします。現在の `src/mocks/addressData.ts` および関連UIをSupabaseを使ったサーバーサイド永続化に置き換えます。

## 用語集

- **Address_Service**: 配送先住所のCRUD操作を担うサービス層（Supabaseクライアントを通じてDBと通信する）
- **Address_Form**: 住所の新規登録・編集フォームコンポーネント
- **Address_List**: 登録済み住所の一覧表示コンポーネント
- **Shipping_Modal**: 注文時に配送先住所を選択するモーダルコンポーネント
- **Validator**: 郵便番号・電話番号などの入力値を検証するロジック
- **AuthContext**: ログイン状態とユーザーIDを提供するReactコンテキスト
- **RLS**: Row Level Security。SupabaseのPostgreSQLで行単位のアクセス制御を実現する機能
- **デフォルト住所**: ユーザーが複数の住所を持つ場合に、注文時に初期選択される住所

---

## 要件

### 要件1: 住所の新規登録

**ユーザーストーリー:** ログインユーザーとして、配送先住所を新規登録したい。そうすることで、注文時に毎回住所を入力する手間を省ける。

#### 受け入れ基準

1. WHEN ログイン済みユーザーが有効な住所フォームを送信したとき、THE Address_Service SHALL その住所をSupabaseの `addresses` テーブルに保存する
2. WHEN 住所が正常に保存されたとき、THE Address_List SHALL 新しく登録された住所を一覧に表示する
3. WHEN ユーザーが最初の住所を登録したとき、THE Address_Service SHALL その住所を自動的にデフォルト住所として設定する
4. WHEN ユーザーが「デフォルトに設定する」チェックボックスをオンにして住所を登録したとき、THE Address_Service SHALL 既存のデフォルト住所のフラグを解除し、新しい住所をデフォルトに設定する
5. THE Address_Service SHALL 1ユーザーあたり最大10件の住所登録を許可する
6. IF ユーザーが既に10件の住所を登録している場合、THEN THE Address_Form SHALL 新規登録ボタンを無効化し、上限に達した旨のメッセージを表示する

---

### 要件2: 住所の編集

**ユーザーストーリー:** ログインユーザーとして、登録済みの住所を編集したい。そうすることで、引越しや誤入力があった場合に住所情報を最新の状態に保てる。

#### 受け入れ基準

1. WHEN ログイン済みユーザーが既存住所の編集フォームを送信したとき、THE Address_Service SHALL Supabaseの `addresses` テーブルの該当レコードを更新する
2. WHEN 住所が正常に更新されたとき、THE Address_List SHALL 更新後の内容を即座に反映する
3. WHEN ユーザーが編集フォームで「デフォルトに設定する」をオンにして保存したとき、THE Address_Service SHALL 他の住所のデフォルトフラグを解除し、編集中の住所をデフォルトに設定する
4. IF 編集対象の住所IDが認証済みユーザーのIDと紐付いていない場合、THEN THE Address_Service SHALL 更新を拒否し、エラーを返す

---

### 要件3: 住所の削除

**ユーザーストーリー:** ログインユーザーとして、不要になった住所を削除したい。そうすることで、住所一覧を整理できる。

#### 受け入れ基準

1. WHEN ログイン済みユーザーが住所の削除を確定したとき、THE Address_Service SHALL Supabaseの `addresses` テーブルから該当レコードを削除する
2. WHEN 削除対象の住所がデフォルト住所であり、かつ他に住所が残っている場合、THE Address_Service SHALL 残った住所のうち最初のレコードを新しいデフォルト住所に設定する
3. WHEN 住所が正常に削除されたとき、THE Address_List SHALL 削除された住所を一覧から除去する
4. IF 削除対象の住所IDが認証済みユーザーのIDと紐付いていない場合、THEN THE Address_Service SHALL 削除を拒否し、エラーを返す

---

### 要件4: 複数住所の保存と一覧表示

**ユーザーストーリー:** ログインユーザーとして、複数の配送先住所を保存・閲覧したい。そうすることで、自宅・職場など用途に応じた住所を使い分けられる。

#### 受け入れ基準

1. WHEN ログイン済みユーザーが住所管理ページを開いたとき、THE Address_List SHALL そのユーザーに紐付く全住所をSupabaseから取得して表示する
2. THE Address_List SHALL 各住所のラベル・氏名・郵便番号・都道府県・市区町村・番地・電話番号・デフォルトフラグを表示する
3. THE Address_List SHALL デフォルト住所を視覚的に区別して表示する（例: バッジ表示）
4. WHILE ユーザーがログアウト状態のとき、THE Address_List SHALL 住所一覧を表示せず、ログインを促すメッセージを表示する

---

### 要件5: デフォルト住所の設定

**ユーザーストーリー:** ログインユーザーとして、よく使う住所をデフォルトに設定したい。そうすることで、注文時に毎回住所を選び直す手間を省ける。

#### 受け入れ基準

1. WHEN ログイン済みユーザーが一覧から特定の住所を「デフォルトに設定」したとき、THE Address_Service SHALL その住所の `is_default` フラグを `true` に更新し、同ユーザーの他の全住所の `is_default` フラグを `false` に更新する
2. THE Address_Service SHALL 1ユーザーにつき常に最大1件のデフォルト住所のみが存在することを保証する
3. WHEN デフォルト住所の設定が完了したとき、THE Address_List SHALL 変更を即座に反映する

---

### 要件6: 注文時の住所選択

**ユーザーストーリー:** ログインユーザーとして、注文時に登録済みの住所から配送先を選択したい。そうすることで、スムーズに注文を完了できる。

#### 受け入れ基準

1. WHEN ログイン済みユーザーが Shipping_Modal を開いたとき、THE Shipping_Modal SHALL そのユーザーに紐付く全住所をSupabaseから取得して選択肢として表示する
2. WHEN 住所一覧が取得されたとき、THE Shipping_Modal SHALL デフォルト住所を初期選択状態にする
3. IF デフォルト住所が存在しない場合、THEN THE Shipping_Modal SHALL 一覧の先頭の住所を初期選択状態にする
4. IF 登録済み住所が0件の場合、THEN THE Shipping_Modal SHALL 住所登録ページへのリンクを表示し、注文確定ボタンを無効化する
5. WHEN ユーザーが住所を選択して注文を確定したとき、THE Shipping_Modal SHALL 選択された住所IDを注文データに紐付けて保存する

---

### 要件7: 入力バリデーション

**ユーザーストーリー:** ログインユーザーとして、住所フォームに不正な値を入力した場合に適切なエラーメッセージを受け取りたい。そうすることで、正確な住所情報を登録できる。

#### 受け入れ基準

1. WHEN ユーザーが氏名フィールドを空のまま送信したとき、THE Validator SHALL 「氏名を入力してください」というエラーメッセージを表示する
2. WHEN ユーザーが郵便番号フィールドを空のまま送信したとき、THE Validator SHALL 「郵便番号を入力してください」というエラーメッセージを表示する
3. WHEN ユーザーが `/^\d{3}-?\d{4}$/` パターンに一致しない郵便番号を入力したとき、THE Validator SHALL 「正しい郵便番号を入力してください（例: 123-4567）」というエラーメッセージを表示する
4. WHEN ユーザーが市区町村フィールドを空のまま送信したとき、THE Validator SHALL 「市区町村を入力してください」というエラーメッセージを表示する
5. WHEN ユーザーが番地・建物名フィールドを空のまま送信したとき、THE Validator SHALL 「番地・建物名を入力してください」というエラーメッセージを表示する
6. WHEN ユーザーが電話番号フィールドを空のまま送信したとき、THE Validator SHALL 「電話番号を入力してください」というエラーメッセージを表示する
7. WHEN ユーザーが `/^\d{2,4}-?\d{2,4}-?\d{4}$/` パターンに一致しない電話番号を入力したとき、THE Validator SHALL 「正しい電話番号を入力してください」というエラーメッセージを表示する
8. IF バリデーションエラーが1件以上存在する場合、THEN THE Address_Form SHALL フォームの送信を中断し、Supabaseへの書き込みを行わない

---

### 要件8: セキュリティ（アクセス制御）

**ユーザーストーリー:** サービス運営者として、ユーザーが自分の住所のみを操作できるようにしたい。そうすることで、他ユーザーの個人情報が漏洩・改ざんされるリスクを排除できる。

#### 受け入れ基準

1. THE Address_Service SHALL SupabaseのRLSポリシーにより、認証済みユーザーが自分の `user_id` に紐付く住所レコードのみを SELECT・INSERT・UPDATE・DELETE できることを保証する
2. IF 未認証のリクエストが `addresses` テーブルにアクセスしようとした場合、THEN THE Address_Service SHALL そのリクエストを拒否する
3. IF 認証済みユーザーが他ユーザーの住所IDを指定してアクセスしようとした場合、THEN THE Address_Service SHALL そのリクエストを拒否し、データを返さない
4. THE Address_Service SHALL `addresses` テーブルの `user_id` カラムをクライアントから直接書き換えられないよう、RLSポリシーで `auth.uid()` を使って挿入時のユーザーIDを強制する

---

### 要件9: データ移行（localStorage → Supabase）

**ユーザーストーリー:** 開発者として、既存のlocalStorageベースの住所データをSupabaseに移行したい。そうすることで、データの永続性とマルチデバイス対応を実現できる。

#### 受け入れ基準

1. THE Address_Service SHALL `src/mocks/addressData.ts` のlocalStorage操作関数（`getAddresses`, `addAddress`, `updateAddress`, `deleteAddress`, `setDefaultAddress`）をSupabaseクライアントを使った非同期関数に置き換える
2. THE Address_Service SHALL 既存の `Address` 型インターフェース（`id`, `label`, `name`, `postalCode`, `prefecture`, `city`, `street`, `phone`, `isDefault`）との互換性を維持する
3. THE Address_Service SHALL Supabaseの `addresses` テーブルのスネークケースカラム名（例: `is_default`, `postal_code`）とフロントエンドのキャメルケースプロパティ名を相互変換する
4. WHEN Address_Service の関数がエラーを返した場合、THE Address_Form SHALL ユーザーに操作失敗を通知するエラーメッセージを表示する
