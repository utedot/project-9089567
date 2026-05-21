import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "./db.js";
import { randomUUID } from "crypto";

const JWT_SECRET = process.env.JWT_SECRET ?? "oripa-jwt-secret-key-2026";
const PORT = process.env.PORT ?? 4000;

const app = express();
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// ─── JWT 検証ミドルウェア ───────────────────────────────
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "認証が必要です" });
  }
  try {
    const payload = jwt.verify(authHeader.slice(7), JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ error: "トークンが無効です" });
  }
}

// ─── 初期ユーザー作成 ──────────────────────────────────
async function seedUsers() {
  const users = [
    { email: "admin@oripa.jp", name: "管理者",       password: "admin1234", isAdmin: true },
    { email: "test@oripa.jp",  name: "テストユーザー", password: "test1234",  isAdmin: false },
  ];

  for (const u of users) {
    const { rows } = await pool.query("SELECT id FROM users WHERE email = $1", [u.email]);
    if (rows.length === 0) {
      const hash = await bcrypt.hash(u.password, 10);
      await pool.query(
        "INSERT INTO users (email, name, password_hash, is_admin) VALUES ($1, $2, $3, $4)",
        [u.email, u.name, hash, u.isAdmin]
      );
      console.log(`✅ ユーザー作成: ${u.email} / ${u.password}`);
    }
  }
}

// ─── 認証 API ─────────────────────────────────────────

// POST /api/auth/login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "メールアドレスとパスワードを入力してください" });
  }

  const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (rows.length === 0) {
    return res.status(401).json({ error: "メールアドレスまたはパスワードが正しくありません" });
  }

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: "メールアドレスまたはパスワードが正しくありません" });
  }

  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: "7d" });
  return res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, isAdmin: user.is_admin, createdAt: user.created_at },
  });
});

// POST /api/auth/signup
app.post("/api/auth/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "全ての項目を入力してください" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "パスワードは6文字以上で入力してください" });
  }

  const { rows: existing } = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.length > 0) {
    return res.status(409).json({ error: "このメールアドレスは既に登録されています" });
  }

  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    "INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING *",
    [email, name, hash]
  );
  const user = rows[0];
  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: "7d" });
  return res.status(201).json({
    token,
    user: { id: user.id, email: user.email, name: user.name, isAdmin: user.is_admin, createdAt: user.created_at },
  });
});

// GET /api/auth/me
app.get("/api/auth/me", authMiddleware, async (req, res) => {
  const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [req.userId]);
  if (rows.length === 0) return res.status(404).json({ error: "ユーザーが見つかりません" });
  const user = rows[0];
  return res.json({ id: user.id, email: user.email, name: user.name, isAdmin: user.is_admin, createdAt: user.created_at });
});

// ─── 住所 API ─────────────────────────────────────────

// GET /api/addresses
app.get("/api/addresses", authMiddleware, async (req, res) => {
  const { rows } = await pool.query(
    "SELECT * FROM addresses WHERE user_id = $1 ORDER BY created_at ASC",
    [req.userId]
  );
  return res.json(rows.map(toAddress));
});

// POST /api/addresses
app.post("/api/addresses", authMiddleware, async (req, res) => {
  const { label, name, postalCode, prefecture, city, street, phone, isDefault } = req.body;

  // 件数上限チェック
  const { rows: count } = await pool.query(
    "SELECT COUNT(*) FROM addresses WHERE user_id = $1",
    [req.userId]
  );
  if (parseInt(count[0].count) >= 10) {
    return res.status(400).json({ error: "ADDRESS_LIMIT_EXCEEDED" });
  }

  // デフォルト設定 or 初回登録
  const isFirst = parseInt(count[0].count) === 0;
  const shouldBeDefault = isDefault || isFirst;

  if (shouldBeDefault) {
    await pool.query("UPDATE addresses SET is_default = FALSE WHERE user_id = $1", [req.userId]);
  }

  const { rows } = await pool.query(
    `INSERT INTO addresses (user_id, label, name, postal_code, prefecture, city, street, phone, is_default)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [req.userId, label || "住所", name, postalCode, prefecture, city, street, phone, shouldBeDefault]
  );
  return res.status(201).json(toAddress(rows[0]));
});

// PUT /api/addresses/:id
app.put("/api/addresses/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { label, name, postalCode, prefecture, city, street, phone, isDefault } = req.body;

  if (isDefault) {
    await pool.query("UPDATE addresses SET is_default = FALSE WHERE user_id = $1", [req.userId]);
  }

  const { rows } = await pool.query(
    `UPDATE addresses
     SET label=$1, name=$2, postal_code=$3, prefecture=$4, city=$5, street=$6, phone=$7, is_default=$8
     WHERE id=$9 AND user_id=$10 RETURNING *`,
    [label, name, postalCode, prefecture, city, street, phone, isDefault ?? false, id, req.userId]
  );
  if (rows.length === 0) return res.status(404).json({ error: "住所が見つかりません" });
  return res.json(toAddress(rows[0]));
});

// DELETE /api/addresses/:id
app.delete("/api/addresses/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;

  // デフォルト住所かチェック
  const { rows: target } = await pool.query(
    "SELECT * FROM addresses WHERE id = $1 AND user_id = $2",
    [id, req.userId]
  );
  if (target.length === 0) return res.status(404).json({ error: "住所が見つかりません" });

  if (target[0].is_default) {
    // 残りの先頭住所をデフォルトに
    const { rows: remaining } = await pool.query(
      "SELECT id FROM addresses WHERE user_id = $1 AND id != $2 ORDER BY created_at ASC LIMIT 1",
      [req.userId, id]
    );
    if (remaining.length > 0) {
      await pool.query("UPDATE addresses SET is_default = TRUE WHERE id = $1", [remaining[0].id]);
    }
  }

  await pool.query("DELETE FROM addresses WHERE id = $1 AND user_id = $2", [id, req.userId]);
  return res.status(204).send();
});

// PATCH /api/addresses/:id/default
app.patch("/api/addresses/:id/default", authMiddleware, async (req, res) => {
  const { id } = req.params;
  await pool.query("UPDATE addresses SET is_default = FALSE WHERE user_id = $1", [req.userId]);
  const { rows } = await pool.query(
    "UPDATE addresses SET is_default = TRUE WHERE id = $1 AND user_id = $2 RETURNING *",
    [id, req.userId]
  );
  if (rows.length === 0) return res.status(404).json({ error: "住所が見つかりません" });
  return res.json(toAddress(rows[0]));
});

// ─── ヘルパー ──────────────────────────────────────────
function toAddress(row) {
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

// ─── 起動 ─────────────────────────────────────────────
await seedUsers();
app.listen(PORT, () => {
  console.log(`🚀 APIサーバー起動: http://localhost:${PORT}`);
});
