-- =============================================
-- 1. profiles テーブルの作成
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS（Row Level Security）を有効化
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 全ユーザーが自分のプロフィールを読める
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- 全ユーザーが自分のプロフィールを更新できる
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- 全ユーザーが自分のプロフィールを挿入できる
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- =============================================
-- 2. 新規ユーザー登録時に profiles を自動作成するトリガー
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, is_admin)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    FALSE
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- 3. テストユーザーの作成
--    Supabase Dashboard > Authentication > Users から
--    以下のユーザーを手動で作成してください：
--
--    【一般ユーザー】
--    Email:    test@oripa.jp
--    Password: test1234
--
--    【管理者ユーザー】
--    Email:    admin@oripa.jp
--    Password: admin1234
--
--    ユーザー作成後、以下のSQLで管理者フラグを設定してください：
-- =============================================

-- 管理者ユーザーに is_admin フラグを設定（ユーザー作成後に実行）
UPDATE public.profiles
SET is_admin = TRUE, name = '管理者'
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'admin@oripa.jp'
);

-- 一般テストユーザーの名前を設定（ユーザー作成後に実行）
UPDATE public.profiles
SET name = 'テストユーザー'
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'test@oripa.jp'
);

-- =============================================
-- 4. addresses テーブルの作成
-- =============================================
CREATE TABLE IF NOT EXISTS public.addresses (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     TEXT        NOT NULL,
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
CREATE INDEX IF NOT EXISTS idx_addresses_user_id
  ON public.addresses (user_id);

CREATE INDEX IF NOT EXISTS idx_addresses_user_default
  ON public.addresses (user_id, is_default);

-- updated_at 自動更新トリガー
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS addresses_updated_at ON public.addresses;
CREATE TRIGGER addresses_updated_at
  BEFORE UPDATE ON public.addresses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS を有効化
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;

-- anon key からの全操作を許可（アクセス制御はアプリ側の user_id フィルタで実施）
DROP POLICY IF EXISTS "addresses_allow_all_anon" ON public.addresses;
CREATE POLICY "addresses_allow_all_anon" ON public.addresses
  FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);
