import pg from "pg";

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER ?? "oripa",
  password: process.env.DB_PASSWORD ?? "oripa1234",
  database: process.env.DB_NAME ?? "oripa_db",
});

// 接続確認
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ PostgreSQL 接続エラー:", err.message);
    return;
  }
  release();
  console.log("✅ PostgreSQL に接続しました");
});
