export type Rarity = "N" | "R" | "SR" | "UR";

export interface CardData {
  id: string;
  name: string;
  rarity: Rarity;
  image: string;
  description: string;
  attack?: number;
  defense?: number;
  type: string;
}

export const cardPool: CardData[] = [
  // ── Ultra Rare ──────────────────────────────────────────
  {
    id: "ur-001",
    name: "リザードンex",
    rarity: "UR",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20charizard%20ex%20fire%20dragon%20ultra%20rare%20SAR%20holographic%20rainbow%20foil%20gold%20border%20glowing%20flames%20dark%20background%20premium%20trading%20card%20illustration%20cinematic&width=280&height=400&seq=pk-ur1&orientation=portrait",
    description: "炎を纏う最強の炎ポケモン。その一撃で全てを焼き尽くす。",
    attack: 9000,
    defense: 8500,
    type: "炎",
  },
  {
    id: "ur-002",
    name: "ミュウツーex",
    rarity: "UR",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20mewtwo%20ex%20psychic%20legendary%20ultra%20rare%20SAR%20holographic%20purple%20aura%20rainbow%20foil%20gold%20border%20glowing%20dark%20background%20premium%20trading%20card%20illustration&width=280&height=400&seq=pk-ur2&orientation=portrait",
    description: "人工的に生み出された最強の幻のポケモン。",
    attack: 9500,
    defense: 8000,
    type: "エスパー",
  },
  {
    id: "ur-003",
    name: "ルギアex",
    rarity: "UR",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20lugia%20ex%20flying%20legendary%20silver%20white%20ultra%20rare%20SAR%20holographic%20rainbow%20foil%20gold%20border%20glowing%20wings%20dark%20background%20premium%20trading%20card%20illustration&width=280&height=400&seq=pk-ur3&orientation=portrait",
    description: "海の支配者にして空の守護者。伝説の銀色の翼。",
    attack: 8500,
    defense: 9000,
    type: "ノーマル",
  },
  {
    id: "ur-004",
    name: "ピカチュウex",
    rarity: "UR",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20pikachu%20ex%20electric%20thunder%20ultra%20rare%20SAR%20holographic%20yellow%20gold%20rainbow%20foil%20border%20glowing%20lightning%20dark%20background%20premium%20trading%20card%20illustration&width=280&height=400&seq=pk-ur4&orientation=portrait",
    description: "稲妻を纏う最強のピカチュウ。10万ボルトで全てを貫く。",
    attack: 9200,
    defense: 8800,
    type: "でんき",
  },

  // ── Super Rare ───────────────────────────────────────────
  {
    id: "sr-001",
    name: "ゲンガーex",
    rarity: "SR",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20gengar%20ex%20ghost%20dark%20purple%20super%20rare%20AR%20holographic%20foil%20glowing%20eyes%20dark%20background%20premium%20trading%20card%20illustration%20shiny&width=280&height=400&seq=pk-sr1&orientation=portrait",
    description: "闇夜に潜む最恐のゴーストポケモン。",
    attack: 7500,
    defense: 6500,
    type: "ゴースト",
  },
  {
    id: "sr-002",
    name: "ガブリアスex",
    rarity: "SR",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20garchomp%20ex%20dragon%20blue%20super%20rare%20AR%20holographic%20foil%20glowing%20fins%20dark%20background%20premium%20trading%20card%20illustration%20shiny&width=280&height=400&seq=pk-sr2&orientation=portrait",
    description: "音速で飛ぶ最強のドラゴンポケモン。",
    attack: 7800,
    defense: 6800,
    type: "ドラゴン",
  },
  {
    id: "sr-003",
    name: "エーフィex",
    rarity: "SR",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20espeon%20ex%20psychic%20pink%20purple%20super%20rare%20AR%20holographic%20foil%20glowing%20gem%20dark%20background%20premium%20trading%20card%20illustration%20shiny%20elegant&width=280&height=400&seq=pk-sr3&orientation=portrait",
    description: "太陽の光を浴びて進化した神秘のエスパーポケモン。",
    attack: 7000,
    defense: 6200,
    type: "エスパー",
  },
  {
    id: "sr-004",
    name: "カイリューex",
    rarity: "SR",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20dragonite%20ex%20dragon%20orange%20flying%20super%20rare%20AR%20holographic%20foil%20glowing%20wings%20dark%20background%20premium%20trading%20card%20illustration%20shiny&width=280&height=400&seq=pk-sr4&orientation=portrait",
    description: "海を渡る伝説のドラゴンポケモン。優しい心を持つ。",
    attack: 6800,
    defense: 7500,
    type: "ドラゴン",
  },
  {
    id: "sr-005",
    name: "ブラッキーex",
    rarity: "SR",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20umbreon%20ex%20dark%20black%20yellow%20rings%20super%20rare%20AR%20holographic%20foil%20glowing%20dark%20background%20premium%20trading%20card%20illustration%20shiny%20night&width=280&height=400&seq=pk-sr5&orientation=portrait",
    description: "月の光を浴びて進化した闇のポケモン。",
    attack: 7200,
    defense: 7000,
    type: "あく",
  },

  // ── Rare ─────────────────────────────────────────────────
  {
    id: "r-001",
    name: "ヒトカゲ",
    rarity: "R",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20charmander%20fire%20cute%20rare%20holo%20foil%20glowing%20tail%20flame%20dark%20background%20premium%20trading%20card%20illustration%20shiny&width=280&height=400&seq=pk-r1&orientation=portrait",
    description: "尻尾の炎が消えると命も消える。炎ポケモンの原点。",
    attack: 4500,
    defense: 4000,
    type: "炎",
  },
  {
    id: "r-002",
    name: "ゼニガメ",
    rarity: "R",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20squirtle%20water%20cute%20rare%20holo%20foil%20glowing%20shell%20blue%20dark%20background%20premium%20trading%20card%20illustration%20shiny&width=280&height=400&seq=pk-r2&orientation=portrait",
    description: "甲羅に隠れて水鉄砲を放つ水ポケモン。",
    attack: 4000,
    defense: 5500,
    type: "みず",
  },
  {
    id: "r-003",
    name: "フシギダネ",
    rarity: "R",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20bulbasaur%20grass%20cute%20rare%20holo%20foil%20glowing%20bulb%20green%20dark%20background%20premium%20trading%20card%20illustration%20shiny&width=280&height=400&seq=pk-r3&orientation=portrait",
    description: "背中の種から不思議なエネルギーを吸収する。",
    attack: 4200,
    defense: 4800,
    type: "くさ",
  },
  {
    id: "r-004",
    name: "イーブイ",
    rarity: "R",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20eevee%20normal%20cute%20fluffy%20rare%20holo%20foil%20glowing%20brown%20dark%20background%20premium%20trading%20card%20illustration%20shiny%20adorable&width=280&height=400&seq=pk-r4&orientation=portrait",
    description: "8種類に進化できる可能性を秘めた不思議なポケモン。",
    attack: 4000,
    defense: 4500,
    type: "ノーマル",
  },
  {
    id: "r-005",
    name: "ピカチュウ",
    rarity: "R",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20pikachu%20electric%20cute%20rare%20holo%20foil%20glowing%20yellow%20cheeks%20dark%20background%20premium%20trading%20card%20illustration%20shiny%20lightning&width=280&height=400&seq=pk-r5&orientation=portrait",
    description: "ほっぺの電気袋に電気を蓄えるでんきポケモン。",
    attack: 5000,
    defense: 4000,
    type: "でんき",
  },
  {
    id: "r-006",
    name: "ミュウ",
    rarity: "R",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20mew%20psychic%20pink%20legendary%20rare%20holo%20foil%20glowing%20cute%20dark%20background%20premium%20trading%20card%20illustration%20shiny%20ethereal&width=280&height=400&seq=pk-r6&orientation=portrait",
    description: "全てのポケモンのDNAを持つ幻のポケモン。",
    attack: 5500,
    defense: 5500,
    type: "エスパー",
  },

  // ── Normal ───────────────────────────────────────────────
  {
    id: "n-001",
    name: "コラッタ",
    rarity: "N",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20rattata%20normal%20common%20purple%20rat%20simple%20dark%20background%20trading%20card%20illustration%20basic&width=280&height=400&seq=pk-n1&orientation=portrait",
    description: "どこにでもいる普通のポケモン。すばやさが自慢。",
    attack: 2000,
    defense: 2000,
    type: "ノーマル",
  },
  {
    id: "n-002",
    name: "ポッポ",
    rarity: "N",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20pidgey%20normal%20flying%20common%20bird%20simple%20dark%20background%20trading%20card%20illustration%20basic&width=280&height=400&seq=pk-n2&orientation=portrait",
    description: "どこにでも飛んでいる普通の鳥ポケモン。",
    attack: 1800,
    defense: 2200,
    type: "ひこう",
  },
  {
    id: "n-003",
    name: "コダック",
    rarity: "N",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20psyduck%20water%20common%20yellow%20duck%20headache%20simple%20dark%20background%20trading%20card%20illustration%20basic&width=280&height=400&seq=pk-n3&orientation=portrait",
    description: "頭痛が続くと不思議な力が出るポケモン。",
    attack: 2200,
    defense: 2000,
    type: "みず",
  },
  {
    id: "n-004",
    name: "ニャース",
    rarity: "N",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20meowth%20normal%20common%20cat%20coin%20simple%20dark%20background%20trading%20card%20illustration%20basic&width=280&height=400&seq=pk-n4&orientation=portrait",
    description: "コインを集めるのが大好きな猫ポケモン。",
    attack: 1600,
    defense: 2000,
    type: "ノーマル",
  },
  {
    id: "n-005",
    name: "ディグダ",
    rarity: "N",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20diglett%20ground%20common%20mole%20simple%20dark%20background%20trading%20card%20illustration%20basic&width=280&height=400&seq=pk-n5&orientation=portrait",
    description: "地面に潜って素早く移動するもぐらポケモン。",
    attack: 2500,
    defense: 1500,
    type: "じめん",
  },
  {
    id: "n-006",
    name: "マンキー",
    rarity: "N",
    image: "https://readdy.ai/api/search-image?query=pokemon%20card%20style%20mankey%20fighting%20common%20monkey%20angry%20simple%20dark%20background%20trading%20card%20illustration%20basic&width=280&height=400&seq=pk-n6&orientation=portrait",
    description: "すぐに怒る短気な猿ポケモン。パンチが得意。",
    attack: 2800,
    defense: 1800,
    type: "かくとう",
  },
];

export const rarityConfig = {
  UR: { weight: 5, label: "ウルトラレア", color: "#ff6b35", glowColor: "rgba(255,107,53,0.8)" },
  SR: { weight: 15, label: "スーパーレア", color: "#f0d060", glowColor: "rgba(240,208,96,0.7)" },
  R: { weight: 30, label: "レア", color: "#60c0ff", glowColor: "rgba(96,192,255,0.6)" },
  N: { weight: 50, label: "ノーマル", color: "#aaaaaa", glowColor: "rgba(200,200,200,0.3)" },
};

export const drawCards = (count: number): CardData[] => {
  const urCards = cardPool.filter((c) => c.rarity === "UR");
  const srCards = cardPool.filter((c) => c.rarity === "SR");
  const rCards = cardPool.filter((c) => c.rarity === "R");
  const nCards = cardPool.filter((c) => c.rarity === "N");

  const result: CardData[] = [];

  for (let i = 0; i < count; i++) {
    const roll = Math.random() * 100;
    let pool: CardData[];
    if (roll < 5) {
      pool = urCards;
    } else if (roll < 20) {
      pool = srCards;
    } else if (roll < 50) {
      pool = rCards;
    } else {
      pool = nCards;
    }
    const card = pool[Math.floor(Math.random() * pool.length)];
    result.push({ ...card });
  }
  return result;
};
