/**
 * ポケモンカード風カード画像コンポーネント
 * PokeAPI の公式スプライト（GitHub公開リポジトリ）を使用
 */

interface CardImageProps {
  name: string;
  rarity?: "UR" | "SR" | "R" | "N";
  type?: string;
  pokedexId?: number;
  className?: string;
  style?: React.CSSProperties;
}

// カード名 → 図鑑番号のマッピング
const nameToPokedexId: Record<string, number> = {
  "リザードンex": 6,
  "ミュウツーex":  150,
  "ルギアex":      249,
  "ピカチュウex":  25,
  "ゲンガーex":    94,
  "ガブリアスex":  445,
  "エーフィex":    196,
  "カイリューex":  149,
  "ブラッキーex":  197,
  "ヒトカゲ":      4,
  "ゼニガメ":      7,
  "フシギダネ":    1,
  "イーブイ":      133,
  "ピカチュウ":    25,
  "ミュウ":        151,
  "コラッタ":      19,
  "ポッポ":        16,
  "コダック":      54,
  "ニャース":      52,
  "ディグダ":      50,
  "マンキー":      56,
};

const typeColors: Record<string, { bg: string; accent: string; border: string; label: string }> = {
  炎:       { bg: "linear-gradient(160deg, #2d0e00 0%, #5c1a00 50%, #2d0e00 100%)", accent: "#ff6b35", border: "#ff6b35", label: "炎" },
  みず:     { bg: "linear-gradient(160deg, #001a3d 0%, #003d7a 50%, #001a3d 100%)", accent: "#4db8ff", border: "#4db8ff", label: "水" },
  くさ:     { bg: "linear-gradient(160deg, #0a2d00 0%, #1a5c00 50%, #0a2d00 100%)", accent: "#5ddd3c", border: "#5ddd3c", label: "草" },
  でんき:   { bg: "linear-gradient(160deg, #2d2500 0%, #5c4d00 50%, #2d2500 100%)", accent: "#ffd700", border: "#ffd700", label: "電気" },
  エスパー: { bg: "linear-gradient(160deg, #2d0030 0%, #5c0060 50%, #2d0030 100%)", accent: "#ff69b4", border: "#ff69b4", label: "超" },
  ゴースト: { bg: "linear-gradient(160deg, #0d0020 0%, #1a0040 50%, #0d0020 100%)", accent: "#9b59b6", border: "#9b59b6", label: "悪" },
  ドラゴン: { bg: "linear-gradient(160deg, #00003d 0%, #00007a 50%, #00003d 100%)", accent: "#6666ff", border: "#6666ff", label: "竜" },
  あく:     { bg: "linear-gradient(160deg, #0d0d0d 0%, #1a1a1a 50%, #0d0d0d 100%)", accent: "#888888", border: "#888888", label: "悪" },
  ひこう:   { bg: "linear-gradient(160deg, #0d1a2d 0%, #1a3d5c 50%, #0d1a2d 100%)", accent: "#87ceeb", border: "#87ceeb", label: "飛" },
  かくとう: { bg: "linear-gradient(160deg, #2d1000 0%, #5c2000 50%, #2d1000 100%)", accent: "#cc7722", border: "#cc7722", label: "闘" },
  じめん:   { bg: "linear-gradient(160deg, #2d1a00 0%, #5c3300 50%, #2d1a00 100%)", accent: "#c8a050", border: "#c8a050", label: "地" },
  ノーマル: { bg: "linear-gradient(160deg, #1a1a1a 0%, #333333 50%, #1a1a1a 100%)", accent: "#aaaaaa", border: "#aaaaaa", label: "無" },
};

const rarityStyles: Record<string, { foil: string; glow: string; badge: string; label: string }> = {
  UR: {
    foil: "linear-gradient(135deg, rgba(255,107,53,0.4) 0%, rgba(255,215,0,0.4) 25%, rgba(255,107,53,0.4) 50%, rgba(255,165,0,0.4) 75%, rgba(255,107,53,0.4) 100%)",
    glow: "0 0 30px rgba(255,107,53,0.8), 0 0 60px rgba(255,107,53,0.4)",
    badge: "linear-gradient(90deg, #ff6b35, #ffd700, #ff6b35)",
    label: "SAR",
  },
  SR: {
    foil: "linear-gradient(135deg, rgba(240,208,96,0.3) 0%, rgba(255,255,200,0.3) 50%, rgba(240,208,96,0.3) 100%)",
    glow: "0 0 20px rgba(240,208,96,0.6), 0 0 40px rgba(240,208,96,0.3)",
    badge: "linear-gradient(90deg, #f0d060, #fff4cc, #f0d060)",
    label: "AR",
  },
  R: {
    foil: "linear-gradient(135deg, rgba(96,192,255,0.2) 0%, rgba(200,240,255,0.2) 50%, rgba(96,192,255,0.2) 100%)",
    glow: "0 0 15px rgba(96,192,255,0.5)",
    badge: "linear-gradient(90deg, #60c0ff, #c0e8ff, #60c0ff)",
    label: "キラ",
  },
  N: {
    foil: "",
    glow: "none",
    badge: "linear-gradient(90deg, #888, #ccc, #888)",
    label: "C",
  },
};

export default function CardImage({ name, rarity = "N", type = "ノーマル", pokedexId, className, style }: CardImageProps) {
  const tc = typeColors[type] ?? typeColors["ノーマル"];
  const rs = rarityStyles[rarity];
  const dexId = pokedexId ?? nameToPokedexId[name] ?? 132; // デフォルトはメタモン
  const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dexId}.png`;

  return (
    <div
      className={className}
      style={{
        background: tc.bg,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        ...style,
      }}
    >
      {/* ホログラムフォイル（UR/SR/R） */}
      {rs.foil && (
        <div style={{
          position: "absolute", inset: 0,
          background: rs.foil,
          mixBlendMode: "screen",
          animation: rarity === "UR" ? "holographic 2s ease-in-out infinite" : undefined,
          zIndex: 2,
          pointerEvents: "none",
        }} />
      )}

      {/* 背景ドットパターン */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `radial-gradient(circle, ${tc.accent}20 1px, transparent 1px)`,
        backgroundSize: "12px 12px",
        zIndex: 1,
      }} />

      {/* タイプカラーグロー */}
      <div style={{
        position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at 50% 60%, ${tc.accent}25 0%, transparent 70%)`,
        zIndex: 1,
      }} />

      {/* ポケモンスプライト */}
      <div style={{
        position: "relative", zIndex: 3,
        width: "80%", paddingTop: "8px",
        display: "flex", alignItems: "center", justifyContent: "center",
        filter: rarity === "UR"
          ? `drop-shadow(0 0 12px ${tc.accent}) drop-shadow(0 0 24px ${tc.accent}80)`
          : rarity === "SR"
          ? `drop-shadow(0 0 8px ${tc.accent})`
          : "none",
      }}>
        <img
          src={spriteUrl}
          alt={name}
          style={{ width: "100%", height: "auto", imageRendering: "auto" }}
          onError={(e) => {
            // フォールバック: メタモン
            (e.target as HTMLImageElement).src =
              "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/132.png";
          }}
        />
      </div>

      {/* レアリティバッジ */}
      <div style={{
        position: "absolute", top: "5px", right: "5px",
        background: rs.badge,
        color: "#000", fontSize: "0.55rem", fontWeight: 900,
        padding: "2px 6px", borderRadius: "4px", zIndex: 4,
        boxShadow: rs.glow,
      }}>
        {rs.label}
      </div>

      {/* タイプバッジ */}
      <div style={{
        position: "absolute", top: "5px", left: "5px",
        background: `${tc.accent}33`,
        color: tc.accent, fontSize: "0.55rem", fontWeight: 700,
        padding: "2px 5px", borderRadius: "4px", zIndex: 4,
        border: `1px solid ${tc.accent}66`,
      }}>
        {tc.label}
      </div>
    </div>
  );
}

// ─── パックサムネイル ────────────────────────────────────────

interface PackImageProps {
  name: string;
  tag?: string;
  className?: string;
  style?: React.CSSProperties;
}

const packConfig: Record<string, {
  bg: string; accent: string; foil: string;
  mascotId: number; title: string; subtitle: string;
}> = {
  "炎龍伝説パック": {
    bg: "linear-gradient(160deg, #0d0200 0%, #3d0800 40%, #1a0400 100%)",
    accent: "#ff6b35", foil: "rgba(255,107,53,0.15)",
    mascotId: 6, title: "炎龍伝説", subtitle: "FIRE DRAGON LEGEND",
  },
  "銀河ミュウパック": {
    bg: "linear-gradient(160deg, #020010 0%, #0d0040 40%, #020010 100%)",
    accent: "#cc66ff", foil: "rgba(200,100,255,0.15)",
    mascotId: 151, title: "銀河ミュウ", subtitle: "GALAXY MEW",
  },
  "黒炎リザードンパック": {
    bg: "linear-gradient(160deg, #020202 0%, #1a0800 40%, #020202 100%)",
    accent: "#ff3300", foil: "rgba(255,50,0,0.15)",
    mascotId: 6, title: "黒炎リザードン", subtitle: "BLACK FLAME",
  },
  "桜舞うイーブイパック": {
    bg: "linear-gradient(160deg, #1a0010 0%, #3d0020 40%, #1a0010 100%)",
    accent: "#ff80b0", foil: "rgba(255,128,176,0.15)",
    mascotId: 133, title: "桜舞うイーブイ", subtitle: "SAKURA EEVEE",
  },
  "雷神ピカチュウパック": {
    bg: "linear-gradient(160deg, #0d0d00 0%, #2d2500 40%, #0d0d00 100%)",
    accent: "#ffd700", foil: "rgba(255,215,0,0.15)",
    mascotId: 25, title: "雷神ピカチュウ", subtitle: "THUNDER GOD",
  },
};

export function PackImage({ name, tag, className, style }: PackImageProps) {
  const cfg = packConfig[name] ?? {
    bg: "linear-gradient(160deg, #0a0a1a, #1a1a2d)",
    accent: "#c9a84c", foil: "rgba(201,168,76,0.15)",
    mascotId: 132, title: name, subtitle: "PACK",
  };

  const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${cfg.mascotId}.png`;

  return (
    <div
      className={className}
      style={{
        background: cfg.bg,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      {/* ホログラムオーバーレイ */}
      <div style={{
        position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at 50% 30%, ${cfg.foil.replace("0.15", "0.3")}, transparent 70%)`,
        zIndex: 1,
      }} />

      {/* スキャンラインエフェクト */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 2px, ${cfg.accent}08 2px, ${cfg.accent}08 3px)`,
        zIndex: 1,
      }} />

      {/* タグ */}
      {tag && (
        <div style={{
          position: "absolute", top: "8px", left: "8px", zIndex: 4,
          background: `linear-gradient(90deg, ${cfg.accent}, ${cfg.accent}cc)`,
          color: "#000", fontSize: "0.65rem", fontWeight: 900,
          padding: "3px 8px", borderRadius: "20px",
          boxShadow: `0 0 10px ${cfg.accent}80`,
        }}>
          {tag}
        </div>
      )}

      {/* マスコットポケモン */}
      <div style={{
        position: "relative", zIndex: 3,
        width: "55%", maxWidth: "120px",
        filter: `drop-shadow(0 0 16px ${cfg.accent}) drop-shadow(0 0 32px ${cfg.accent}60)`,
      }}>
        <img
          src={spriteUrl}
          alt={name}
          style={{ width: "100%", height: "auto" }}
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/132.png";
          }}
        />
      </div>

      {/* パックタイトル */}
      <div style={{
        position: "relative", zIndex: 3,
        textAlign: "center", marginTop: "4px",
      }}>
        <div style={{
          color: cfg.accent, fontSize: "0.75rem", fontWeight: 900,
          letterSpacing: "0.05em",
          textShadow: `0 0 10px ${cfg.accent}`,
        }}>
          {cfg.title}
        </div>
        <div style={{
          color: `${cfg.accent}80`, fontSize: "0.5rem",
          letterSpacing: "0.1em", fontWeight: 700,
        }}>
          {cfg.subtitle}
        </div>
      </div>

      {/* 5 CARDS バッジ */}
      <div style={{
        position: "absolute", bottom: "6px", right: "8px", zIndex: 4,
        color: `${cfg.accent}80`, fontSize: "0.55rem", fontWeight: 700,
      }}>
        5 CARDS
      </div>
    </div>
  );
}
