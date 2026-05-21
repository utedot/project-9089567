import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { drawCards } from "@/mocks/cardData";
import type { CardData } from "@/mocks/cardData";
import GachaCard from "./GachaCard";
import { rarityConfig } from "@/mocks/cardData";

interface CardDeckProps {
  packId: string;
  packName: string;
  packCost: number;
  points: number;
  isLoggedIn: boolean;
  onDeductPoints: (amount: number) => boolean;
  onComplete?: (cards: CardData[]) => void;
}

export default function CardDeck({
  packId,
  packName,
  packCost,
  points,
  isLoggedIn,
  onDeductPoints,
  onComplete,
}: CardDeckProps) {
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedCount, setFlippedCount] = useState(0);
  const [phase, setPhase] = useState<"idle" | "dealing" | "playing" | "done" | "insufficient">(
    "idle"
  );
  const [showResult, setShowResult] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  const handleDraw = useCallback(() => {
    if (isDrawing) return;

    // Check login
    if (!isLoggedIn) {
      setPhase("insufficient");
      return;
    }

    // Check points
    const success = onDeductPoints(packCost);
    if (!success) {
      setPhase("insufficient");
      return;
    }

    setIsDrawing(true);
    setShowResult(false);
    setFlippedCount(0);
    setPhase("dealing");

    setTimeout(() => {
      const drawn = drawCards(5);
      setCards(drawn);
      setPhase("playing");
      setIsDrawing(false);
    }, 800);
  }, [isDrawing, isLoggedIn, onDeductPoints, packCost]);

  const handleFlip = useCallback(
    (index: number) => {
      setFlippedCount((prev) => {
        const next = prev + 1;
        if (next >= 5) {
          setTimeout(() => {
            setPhase("done");
            setShowResult(true);
            if (onComplete) {
              setCards((currentCards) => {
                onComplete(currentCards);
                return currentCards;
              });
            }
          }, 800);
        }
        return next;
      });
    },
    [onComplete]
  );

  const handleReset = useCallback(() => {
    setPhase("idle");
    setCards([]);
    setFlippedCount(0);
    setShowResult(false);
  }, []);

  const handleDrawAgain = useCallback(() => {
    setPhase("idle");
    setCards([]);
    setFlippedCount(0);
    setShowResult(false);
    setTimeout(handleDraw, 100);
  }, [handleDraw]);

  const flipAll = useCallback(() => {
    if (phase !== "playing") return;
    const cardElements = document.querySelectorAll(".card-flip-wrapper");
    cardElements.forEach((el, i) => {
      setTimeout(() => {
        (el as HTMLElement).click();
      }, i * 200);
    });
  }, [phase]);

  const canDraw = isLoggedIn && points >= packCost;

  return (
    <div className="w-full flex flex-col items-center gap-8">
      {/* Pack Header */}
      <div className="text-center">
        <div className="text-[#c9a84c] text-xs tracking-widest mb-2">NOW PLAYING</div>
        <h2 className="text-2xl sm:text-3xl font-black text-[#e8e0d0]">{packName}</h2>
      </div>

      {/* Idle State */}
      {phase === "idle" && (
        <div className="flex flex-col items-center gap-6">
          <div
            className={`relative w-40 h-56 group ${canDraw ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
            onClick={canDraw ? handleDraw : undefined}
          >
            <div
              className="absolute inset-0 rounded-2xl"
              style={{
                background: "linear-gradient(135deg, #1a1530, #0d0b18)",
                border: "2px solid rgba(201,168,76,0.4)",
              }}
            >
              <div className="absolute inset-0 card-back-pattern opacity-20 rounded-2xl" />
              <div className="relative z-10 flex flex-col items-center justify-center h-full gap-3">
                <i
                  className={`ri-gift-line text-4xl text-[#c9a84c] ${canDraw ? "group-hover:scale-110" : ""} transition-transform`}
                />
                <span className="text-[#c9a84c] text-xs font-bold tracking-widest">DRAW</span>
              </div>
            </div>
            {canDraw && (
              <div
                className="absolute inset-0 rounded-2xl animate-pulse"
                style={{ boxShadow: "0 0 20px rgba(201,168,76,0.3)" }}
              />
            )}
          </div>

          {/* Cost display */}
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
              style={{ background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.2)" }}
            >
              <i className="ri-copper-coin-line text-sm text-[#c9a84c]" />
              <span className="text-sm font-black text-[#f0d080]">{packCost.toLocaleString()}</span>
              <span className="text-xs text-[#c9a84c]/70 font-bold">P 消費</span>
            </div>
            {isLoggedIn && (
              <span className="text-xs text-[#e8e0d0]/30">
                残高: <span className={points >= packCost ? "text-[#c9a84c]" : "text-red-400"}>{points.toLocaleString()}P</span>
              </span>
            )}
          </div>

          <button
            className={`whitespace-nowrap px-10 py-4 rounded-full font-black text-[#0a0a0f] transition-all duration-300 text-lg oripa-btn-3d ${
              canDraw
                ? "bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] cursor-pointer"
                : "bg-gradient-to-r from-[#5a4a20] to-[#7a6a30] cursor-not-allowed opacity-50"
            }`}
            onClick={canDraw ? handleDraw : undefined}
          >
            <i className="ri-flashlight-line mr-2" />
            ガチャを引く！
          </button>

          {/* Not logged in hint */}
          {!isLoggedIn && (
            <p className="text-xs text-[#e8e0d0]/30">
              ガチャを引くには
              <Link to="/login" className="text-[#c9a84c] hover:underline mx-1 cursor-pointer">
                ログイン
              </Link>
              が必要です
            </p>
          )}
          {/* Insufficient points hint */}
          {isLoggedIn && points < packCost && (
            <p className="text-xs text-red-400/70">
              ポイントが不足しています。
              <Link to="/mypage" className="text-[#c9a84c] hover:underline ml-1 cursor-pointer">
                チャージする
              </Link>
            </p>
          )}
        </div>
      )}

      {/* Insufficient State (clicked while not enough) */}
      {phase === "insufficient" && (
        <div className="flex flex-col items-center gap-6 py-8">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}
          >
            <i className="ri-copper-coin-line text-3xl text-red-400" />
          </div>
          {!isLoggedIn ? (
            <>
              <h3 className="text-lg font-black text-[#e8e0d0]">ログインが必要です</h3>
              <p className="text-[#e8e0d0]/40 text-sm">ガチャを引くにはログインしてください</p>
              <div className="flex gap-3">
                <Link
                  to="/login"
                  className="whitespace-nowrap px-6 py-3 rounded-full font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-sm cursor-pointer"
                >
                  ログイン
                </Link>
                <button
                  onClick={handleReset}
                  className="whitespace-nowrap px-6 py-3 rounded-full font-bold text-[#e8e0d0]/60 border border-[#ffffff]/10 text-sm cursor-pointer hover:text-[#e8e0d0] hover:border-[#ffffff]/20 transition-all"
                >
                  戻る
                </button>
              </div>
            </>
          ) : (
            <>
              <h3 className="text-lg font-black text-[#e8e0d0]">ポイントが不足しています</h3>
              <p className="text-[#e8e0d0]/40 text-sm">
                必要: <span className="font-bold text-[#c9a84c]">{packCost.toLocaleString()}P</span>
                　／　残高:{" "}
                <span className="font-bold text-red-400">{points.toLocaleString()}P</span>
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/mypage"
                  className="whitespace-nowrap flex items-center gap-2 px-6 py-3 rounded-full font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-sm cursor-pointer"
                >
                  <i className="ri-add-circle-line" />
                  ポイントをチャージ
                </Link>
                <button
                  onClick={handleReset}
                  className="whitespace-nowrap px-6 py-3 rounded-full font-bold text-[#e8e0d0]/60 border border-[#ffffff]/10 text-sm cursor-pointer hover:text-[#e8e0d0] hover:border-[#ffffff]/20 transition-all"
                >
                  戻る
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Dealing Animation */}
      {phase === "dealing" && (
        <div className="flex items-center justify-center gap-4">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="w-16 h-24 sm:w-24 sm:h-32 rounded-xl"
              style={{
                background: "linear-gradient(135deg, #1a1530, #0d0b18)",
                border: "2px solid rgba(201,168,76,0.3)",
                animation: `card-deal 0.4s ease-out ${i * 0.1}s both`,
              }}
            />
          ))}
        </div>
      )}

      {/* Playing State - Cards */}
      {(phase === "playing" || phase === "done") && cards.length > 0 && (
        <div className="w-full">
          {/* Cards Grid */}
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {cards.map((card, i) => (
              <div
                key={`${packId}-${i}`}
                className="relative"
                style={{ animation: `card-deal 0.5s ease-out ${i * 0.12}s both` }}
              >
                <GachaCard card={card} index={i} onFlip={handleFlip} />
              </div>
            ))}
          </div>

          {/* Flip All Button */}
          {phase === "playing" && flippedCount < 5 && (
            <div className="flex justify-center mt-6">
              <button
                className="whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-bold text-[#c9a84c] border border-[#c9a84c]/30 hover:bg-[#c9a84c]/10 transition-all duration-300 cursor-pointer"
                onClick={flipAll}
              >
                一括公開 ({flippedCount}/5)
              </button>
            </div>
          )}

          {/* Result Area */}
          {showResult && (
            <div className="mt-8 text-center animate-fade-in">
              {/* Best card highlight */}
              <div className="mb-6">
                {(() => {
                  const best = [...cards].sort((a, b) => {
                    const order = { UR: 0, SR: 1, R: 2, N: 3 };
                    return order[a.rarity] - order[b.rarity];
                  })[0];
                  const cfg = rarityConfig[best.rarity];
                  return (
                    <div
                      className="inline-flex items-center gap-3 px-6 py-3 rounded-full"
                      style={{
                        background: `${cfg.color}15`,
                        border: `1px solid ${cfg.color}44`,
                      }}
                    >
                      <span className="text-lg font-black" style={{ color: cfg.color }}>
                        {best.rarity}
                      </span>
                      <span className="text-[#e8e0d0]/70 text-sm">最高レア：</span>
                      <span className="text-[#e8e0d0] font-bold text-sm">{best.name}</span>
                    </div>
                  );
                })()}
              </div>

              {/* Rarity Summary */}
              <div className="flex items-center justify-center gap-3 mb-8 flex-wrap">
                {(["UR", "SR", "R", "N"] as const).map((r) => {
                  const count = cards.filter((c) => c.rarity === r).length;
                  if (count === 0) return null;
                  const cfg = rarityConfig[r];
                  return (
                    <div
                      key={r}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
                      style={{ background: `${cfg.color}15` }}
                    >
                      <span className="text-xs font-black" style={{ color: cfg.color }}>
                        {r}
                      </span>
                      <span className="text-[#e8e0d0]/60 text-xs">×{count}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  className={`whitespace-nowrap px-10 py-4 rounded-full font-black transition-all duration-300 text-base oripa-btn-3d ${
                    isLoggedIn && points >= packCost
                      ? "text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] cursor-pointer"
                      : "text-[#0a0a0f]/50 bg-gradient-to-r from-[#5a4a20] to-[#7a6a30] cursor-not-allowed opacity-50"
                  }`}
                  onClick={isLoggedIn && points >= packCost ? handleDrawAgain : undefined}
                >
                  <i className="ri-refresh-line mr-2" />
                  もう一度引く
                  {isLoggedIn && points < packCost && (
                    <span className="ml-2 text-xs opacity-70">（残高不足）</span>
                  )}
                </button>
                <button
                  className="whitespace-nowrap px-10 py-4 rounded-full font-bold text-[#c9a84c] border border-[#c9a84c]/40 hover:bg-[#c9a84c]/10 transition-all duration-300 text-base cursor-pointer"
                  onClick={handleReset}
                >
                  パック選択に戻る
                </button>
              </div>

              {/* Low points warning */}
              {isLoggedIn && points < packCost && (
                <div className="mt-4">
                  <Link
                    to="/mypage"
                    className="whitespace-nowrap inline-flex items-center gap-2 text-sm text-[#c9a84c] hover:underline cursor-pointer"
                  >
                    <i className="ri-add-circle-line" />
                    ポイントをチャージする
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
