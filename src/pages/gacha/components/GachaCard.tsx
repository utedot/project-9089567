import { useState, useCallback } from "react";
import type { CardData } from "@/mocks/cardData";
import { rarityConfig } from "@/mocks/cardData";
import CardImage from "@/components/base/CardImage";

interface GachaCardProps {
  card: CardData;
  index: number;
  onFlip: (index: number) => void;
}

function ParticleEffect() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
      {[...Array(16)].map((_, i) => (
        <div
          key={i}
          className="ur-particle"
          style={{
            position: "absolute",
            width: `${Math.random() * 6 + 3}px`,
            height: `${Math.random() * 6 + 3}px`,
            borderRadius: "50%",
            background: `hsl(${Math.random() * 60 + 20}, 100%, 70%)`,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 0.5}s`,
            animationDuration: `${Math.random() * 1 + 0.8}s`,
          }}
        />
      ))}
    </div>
  );
}

function RarityBadge({ rarity }: { rarity: CardData["rarity"] }) {
  const cfg = rarityConfig[rarity];
  return (
    <span
      className="inline-block px-2 py-0.5 rounded text-xs font-black tracking-widest"
      style={{ background: `${cfg.color}22`, color: cfg.color, border: `1px solid ${cfg.color}44` }}
    >
      {rarity}
    </span>
  );
}

export default function GachaCard({ card, index, onFlip }: GachaCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [animating, setAnimating] = useState(false);
  const cfg = rarityConfig[card.rarity];

  const handleClick = useCallback(() => {
    if (flipped || animating) return;
    setAnimating(true);
    setTimeout(() => {
      setFlipped(true);
      setAnimating(false);
      onFlip(index);
    }, 350);
  }, [flipped, animating, index, onFlip]);

  const getSREffect = () => {
    if (card.rarity === "UR") return "ur-card-effect";
    if (card.rarity === "SR") return "sr-card-effect";
    if (card.rarity === "R") return "r-card-effect";
    return "";
  };

  return (
    <div
      className="card-flip-wrapper cursor-pointer"
      onClick={handleClick}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div
        className={`card-flip-inner ${flipped ? "flipped" : ""} ${animating ? "card-animating" : ""}`}
      >
        {/* Back face */}
        <div className="card-face card-back rounded-2xl flex flex-col items-center justify-center">
          <div className="w-full h-full rounded-2xl overflow-hidden relative"
            style={{ background: "linear-gradient(135deg, #1a1530 0%, #0d0b18 100%)", border: "2px solid rgba(201,168,76,0.3)" }}
          >
            {/* Pattern */}
            <div className="absolute inset-0 card-back-pattern opacity-20" />
            <div className="relative z-10 flex flex-col items-center justify-center h-full gap-3">
              <div className="w-12 h-12 flex items-center justify-center text-[#c9a84c] text-3xl">
                <i className="ri-question-mark" />
              </div>
              <div
                className="text-xs tracking-widest font-bold"
                style={{ color: "#c9a84c" }}
              >
                CLICK TO OPEN
              </div>
            </div>
          </div>
        </div>

        {/* Front face */}
        <div className={`card-face card-front rounded-2xl ${getSREffect()}`}>
          {/* UR particles */}
          {flipped && card.rarity === "UR" && <ParticleEffect />}

          <div
            className="w-full h-full rounded-2xl overflow-hidden relative"
            style={{
              background: "linear-gradient(135deg, #1a1530 0%, #0d0b18 100%)",
              border: `2px solid ${cfg.color}`,
              boxShadow: flipped ? `0 0 30px ${cfg.glowColor}, 0 0 60px ${cfg.glowColor}40` : "none",
            }}
          >
            {/* Holographic overlay for SR+ */}
            {(card.rarity === "SR" || card.rarity === "UR") && (
              <div className="absolute inset-0 card-holo-overlay z-10 pointer-events-none rounded-2xl" />
            )}

            {/* Card Image */}
            <div className="relative w-full" style={{ height: "55%" }}>
              <CardImage
                name={card.name}
                rarity={card.rarity}
                type={card.type}
                className="w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0d0b18]/80" />
              {/* Rarity badge overlay on image */}
              <div className="absolute top-2 right-2 z-10">
                <RarityBadge rarity={card.rarity} />
              </div>
            </div>

            {/* Card Info */}
            <div className="p-3 flex flex-col gap-1.5" style={{ height: "45%" }}>
              <div className="flex items-start justify-between gap-1">
                <h3 className="text-[#e8e0d0] font-bold text-sm leading-tight">{card.name}</h3>
              </div>
              <p className="text-[#e8e0d0]/40 text-xs leading-relaxed line-clamp-2">{card.description}</p>
              {card.attack !== undefined && (
                <div className="flex items-center gap-3 mt-auto">
                  <div className="flex items-center gap-1">
                    <i className="ri-sword-line text-[#ff6b35] text-xs" />
                    <span className="text-xs font-bold text-[#e8e0d0]/60">{card.attack}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <i className="ri-shield-line text-[#60c0ff] text-xs" />
                    <span className="text-xs font-bold text-[#e8e0d0]/60">{card.defense}</span>
                  </div>
                  <div className="ml-auto text-xs text-[#e8e0d0]/30">{card.type}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Hover hint when not flipped */}
      {!flipped && (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="bg-[#0a0a0f]/60 text-[#c9a84c] text-xs px-3 py-1 rounded-full border border-[#c9a84c]/30">
            タップで開く
          </div>
        </div>
      )}
    </div>
  );
}
