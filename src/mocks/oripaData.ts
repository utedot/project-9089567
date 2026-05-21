export interface OripaItem {
  id: string;
  name: string;
  price: number;
  description: string;
  thumbnail: string;
  cardCount: number;
  urRate: string;
  srRate: string;
  tag: string;
}

export const oripaList: OripaItem[] = [
  {
    id: "dragon-legend",
    name: "炎龍伝説パック",
    price: 500,
    description: "【爆アド確定】炎を纏う伝説の龍が封入。SAR・URの封入率が特別に高く設定された最強オリパ。ラストワン賞あり！",
    thumbnail: "https://readdy.ai/api/search-image?query=pokemon%20card%20pack%20booster%20fire%20dragon%20charizard%20style%20holographic%20gold%20foil%20premium%20dark%20background%20glowing%20flames%20ultra%20rare%20card%20pack%20art%20cinematic%20luxury&width=600&height=400&seq=oripa-pk1&orientation=landscape",
    cardCount: 5,
    urRate: "5%",
    srRate: "20%",
    tag: "爆アド",
  },
  {
    id: "galaxy-star",
    name: "銀河ミュウパック",
    price: 300,
    description: "【新弾】宇宙を漂う幻のミュウをモチーフにした宇宙テーマオリパ。キラ・ホロカードが多数封入。",
    thumbnail: "https://readdy.ai/api/search-image?query=pokemon%20card%20pack%20booster%20mew%20psychic%20cosmic%20galaxy%20holographic%20rainbow%20foil%20premium%20dark%20space%20background%20glowing%20stars%20ultra%20rare%20card%20pack%20cinematic&width=600&height=400&seq=oripa-pk2&orientation=landscape",
    cardCount: 5,
    urRate: "3%",
    srRate: "15%",
    tag: "新弾",
  },
  {
    id: "phantom-blade",
    name: "黒炎リザードンパック",
    price: 800,
    description: "【高封入率】黒炎をまとった最強リザードンが主役。SAR・特別ARの封入率が全パック中最高水準。",
    thumbnail: "https://readdy.ai/api/search-image?query=pokemon%20card%20pack%20booster%20black%20charizard%20dark%20flame%20obsidian%20holographic%20gold%20foil%20premium%20luxury%20dark%20background%20glowing%20ultra%20rare%20SAR%20card%20pack%20cinematic&width=600&height=400&seq=oripa-pk3&orientation=landscape",
    cardCount: 5,
    urRate: "8%",
    srRate: "25%",
    tag: "高封入率",
  },
  {
    id: "sakura-dream",
    name: "桜舞うイーブイパック",
    price: 400,
    description: "【限定】桜をモチーフにしたイーブイ＆イーブイズの和風テーマオリパ。限定イラストカードを収録。",
    thumbnail: "https://readdy.ai/api/search-image?query=pokemon%20card%20pack%20booster%20eevee%20sakura%20cherry%20blossom%20japanese%20style%20holographic%20pastel%20foil%20premium%20dark%20background%20glowing%20petals%20ultra%20rare%20card%20pack%20elegant%20luxury&width=600&height=400&seq=oripa-pk4&orientation=landscape",
    cardCount: 5,
    urRate: "4%",
    srRate: "18%",
    tag: "限定",
  },
  {
    id: "thunder-god",
    name: "雷神ピカチュウパック",
    price: 1000,
    description: "【プレミアム】稲妻を纏うピカチュウが主役の超プレミアムオリパ。ラストワン賞・W当たり枠あり！",
    thumbnail: "https://readdy.ai/api/search-image?query=pokemon%20card%20pack%20booster%20pikachu%20thunder%20lightning%20electric%20holographic%20gold%20rainbow%20foil%20premium%20luxury%20dark%20background%20glowing%20electric%20ultra%20rare%20SAR%20card%20pack%20epic%20cinematic&width=600&height=400&seq=oripa-pk5&orientation=landscape",
    cardCount: 5,
    urRate: "10%",
    srRate: "30%",
    tag: "ラストワン賞",
  },
];
