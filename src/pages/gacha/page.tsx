import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/feature/Header";
import Footer from "@/components/feature/Footer";
import CardDeck from "./components/CardDeck";
import { oripaList } from "@/mocks/oripaData";
import type { CardData } from "@/mocks/cardData";
import { rarityConfig } from "@/mocks/cardData";
import { useAuth } from "@/contexts/AuthContext";
import { PackImage } from "@/components/base/CardImage";

export default function GachaPage() {
  const [searchParams] = useSearchParams();
  const packParam = searchParams.get("pack");
  const defaultPack = oripaList.find((o) => o.id === packParam) ?? oripaList[0];
  const [selectedPack, setSelectedPack] = useState(defaultPack);
  const [history, setHistory] = useState<CardData[]>([]);
  const { isLoggedIn, points, deductPoints } = useAuth();

  const handleComplete = (cards: CardData[]) => {
    setHistory((prev) => [...cards, ...prev].slice(0, 50));
    const stored = JSON.parse(localStorage.getItem("oripa-collection") ?? "[]");
    const updated = [...cards, ...stored].slice(0, 200);
    localStorage.setItem("oripa-collection", JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0]">
      <Header />

      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6">

          {/* Page Title */}
          <div className="text-center mb-10">
            <p className="text-[#c9a84c] text-xs tracking-widest mb-2">GACHA</p>
            <h1 className="text-3xl sm:text-4xl font-black text-[#e8e0d0] mb-4">
              ガチャ
            </h1>
            <p className="text-[#e8e0d0]/40 text-sm">カードをクリックしてめくろう！</p>
          </div>

          {/* Pack Selector */}
          <div className="mb-10">
            <p className="text-[#e8e0d0]/50 text-xs tracking-widest mb-4 text-center">パックを選択</p>
            <div className="flex flex-wrap justify-center gap-3">
              {oripaList.map((pack) => (
                <button
                  key={pack.id}
                  onClick={() => setSelectedPack(pack)}
                  className={`whitespace-nowrap flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition-all duration-300 cursor-pointer ${
                    selectedPack.id === pack.id
                      ? "bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-[#0a0a0f]"
                      : "border border-[#c9a84c]/20 text-[#e8e0d0]/60 hover:border-[#c9a84c]/50 hover:text-[#c9a84c]"
                  }`}
                >
                  {pack.tag && (
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded ${
                        selectedPack.id === pack.id
                          ? "bg-[#0a0a0f]/20 text-[#0a0a0f]"
                          : "bg-[#c9a84c]/10 text-[#c9a84c]"
                      }`}
                    >
                      {pack.tag}
                    </span>
                  )}
                  {pack.name}
                  <span
                    className={`text-xs font-normal ${
                      selectedPack.id === pack.id ? "text-[#0a0a0f]/70" : "text-[#e8e0d0]/30"
                    }`}
                  >
                    {pack.price.toLocaleString()}P
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Pack Info */}
          <div
            className="max-w-3xl mx-auto mb-10 rounded-2xl overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #12101e, #1a1530)",
              border: "1px solid rgba(201,168,76,0.2)",
            }}
          >
            <div className="flex flex-col sm:flex-row items-stretch">
              <div className="w-full sm:w-48 h-32 sm:h-auto flex-shrink-0">
                <PackImage
                  name={selectedPack.name}
                  tag={selectedPack.tag}
                  className="w-full h-full"
                  style={{ minHeight: "128px" }}
                />
              </div>
              <div className="p-5 flex flex-col justify-center gap-2">
                <h3 className="text-lg font-bold text-[#e8e0d0]">{selectedPack.name}</h3>
                <p className="text-[#e8e0d0]/50 text-sm leading-relaxed">
                  {selectedPack.description}
                </p>
                <div className="flex items-center gap-4 mt-1 flex-wrap">
                  {(["UR", "SR", "R"] as const).map((r) => {
                    const cfg = rarityConfig[r];
                    const rateKey = r === "UR" ? "urRate" : r === "SR" ? "srRate" : null;
                    if (!rateKey) return null;
                    return (
                      <div key={r} className="flex items-center gap-1.5">
                        <span
                          className="text-xs font-bold px-1.5 py-0.5 rounded"
                          style={{ background: `${cfg.color}22`, color: cfg.color }}
                        >
                          {r}
                        </span>
                        <span className="text-xs text-[#e8e0d0]/40">{selectedPack[rateKey]}</span>
                      </div>
                    );
                  })}
                  <div className="ml-auto flex items-center gap-1.5">
                    <i className="ri-copper-coin-line text-[#c9a84c]" />
                    <span className="text-xl font-black text-[#c9a84c]">
                      {selectedPack.price.toLocaleString()}
                    </span>
                    <span className="text-sm font-bold text-[#c9a84c]/70">P</span>
                  </div>
                </div>
                {/* Points balance hint */}
                {isLoggedIn && (
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs text-[#e8e0d0]/30">あなたの残高:</span>
                    <span
                      className={`text-xs font-black ${
                        points >= selectedPack.price ? "text-[#c9a84c]" : "text-red-400"
                      }`}
                    >
                      {points.toLocaleString()}P
                    </span>
                    {points < selectedPack.price && (
                      <span className="text-xs text-red-400/60">
                        (あと {(selectedPack.price - points).toLocaleString()}P 必要)
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card Deck Area */}
          <div className="max-w-4xl mx-auto">
            <CardDeck
              key={selectedPack.id}
              packId={selectedPack.id}
              packName={selectedPack.name}
              packCost={selectedPack.price}
              points={points}
              isLoggedIn={isLoggedIn}
              onDeductPoints={deductPoints}
              onComplete={handleComplete}
            />
          </div>

          {/* Recent History */}
          {history.length > 0 && (
            <div className="max-w-4xl mx-auto mt-16">
              <h3 className="text-[#e8e0d0]/60 text-xs tracking-widest mb-4">
                今セッションの獲得カード
              </h3>
              <div className="flex flex-wrap gap-2">
                {history.slice(0, 20).map((card, i) => {
                  const cfg = rarityConfig[card.rarity];
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
                      style={{ background: `${cfg.color}10`, border: `1px solid ${cfg.color}30` }}
                    >
                      <span className="font-black" style={{ color: cfg.color }}>
                        {card.rarity}
                      </span>
                      <span className="text-[#e8e0d0]/60">{card.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
