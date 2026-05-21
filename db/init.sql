-- =============================================
-- oripa DB 初期化スクリプト
-- =============================================

-- users テーブル
CREATE TABLE IF NOT EXISTS users (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT        NOT NULL UNIQUE,
  name        TEXT        NOT NULL,
  password_hash TEXT      NOT NULL,
  is_admin    BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- addresses テーブル
CREATE TABLE IF NOT EXISTS addresses (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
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

CREATE INDEX IF NOT EXISTS idx_addresses_user_id
  ON addresses (user_id);

CREATE INDEX IF NOT EXISTS idx_addresses_user_default
  ON addresses (user_id, is_default);

-- orders テーブル
CREATE TABLE IF NOT EXISTS orders (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT        NOT NULL UNIQUE,
  user_id      UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- 住所スナップショット（注文時点の住所を保存）
  address_name        TEXT NOT NULL,
  address_postal_code TEXT NOT NULL,
  address_prefecture  TEXT NOT NULL,
  address_city        TEXT NOT NULL,
  address_street      TEXT NOT NULL,
  address_phone       TEXT NOT NULL,
  cards        JSONB       NOT NULL DEFAULT '[]',
  status       TEXT        NOT NULL DEFAULT 'confirmed'
                CHECK (status IN ('confirmed', 'shipping', 'delivered')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  shipped_at   TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);

-- updated_at 自動更新トリガー
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER addresses_updated_at
  BEFORE UPDATE ON addresses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- テストユーザー（パスワードは後でAPIサーバー起動時にハッシュ化して挿入）
-- admin@oripa.jp / admin1234
-- test@oripa.jp  / test1234
