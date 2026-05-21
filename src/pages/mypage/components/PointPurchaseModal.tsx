import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { pointPackages } from "@/mocks/pointPackages";
import { addPointCharge } from "@/mocks/adminData";

interface PointPurchaseModalProps {
  onClose: () => void;
}

export default function PointPurchaseModal({ onClose }: PointPurchaseModalProps) {
  const { addPoints, user } = useAuth();
  const [purchased, setPurchased] = useState<string | null>(null);

  const handlePurchase = (pkgId: string, total: number, pkg: typeof pointPackages[number]) => {
    addPoints(total);
    if (user) {
      addPointCharge({
        userName: user.name,
        userEmail: user.email,
        packageName: `${pkg.points.toLocaleString()}P${pkg.bonusPoints > 0 ? ` (+${pkg.bonusPoints.toLocaleString()}P ボーナス)` : ""}`,
        points: total,
        price: pkg.price,
      });
    }
    setPurchased(pkgId);
    setTimeout(() => setPurchased(null), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl overflow-hidden"
        style={{
          background: "linear-gradient(160deg, #12101e, #1a1530)",
          border: "1px solid rgba(201,168,76,0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="px-6 py-5 flex items-center justify-between"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #c9a84c, #f0d080)" }}
            >
              <i className="ri-copper-coin-line text-base text-[#0a0a0f]" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#e8e0d0]">ポイントチャージ</h2>
              <p className="text-[#e8e0d0]/40 text-xs">1P = ¥1 相当</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-[#e8e0d0]/40 hover:text-[#e8e0d0] hover:bg-[#ffffff]/10 transition-all cursor-pointer"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        {/* Note */}
        <div
          className="mx-6 mt-5 mb-1 px-4 py-3 rounded-xl text-xs text-[#c9a84c]/70 flex items-start gap-2"
          style={{ background: "rgba(201,168,76,0.06)", border: "1px solid rgba(201,168,76,0.15)" }}
        >
          <i className="ri-information-line mt-0.5 flex-shrink-0" />
          <span>これはデモ用のポイントシステムです。「購入する」ボタンを押すとポイントが即時付与されます。</span>
        </div>

        {/* Packages */}
        <div className="p-6 flex flex-col gap-3">
          {pointPackages.map((pkg) => {
            const total = pkg.points + pkg.bonusPoints;
            const isPurchased = purchased === pkg.id;
            return (
              <div
                key={pkg.id}
                className="relative flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200"
                style={{
                  background: pkg.popular
                    ? "linear-gradient(135deg, rgba(201,168,76,0.12), rgba(240,208,128,0.06))"
                    : "rgba(255,255,255,0.03)",
                  border: pkg.popular
                    ? "1px solid rgba(201,168,76,0.35)"
                    : "1px solid rgba(255,255,255,0.07)",
                }}
              >
                {/* Popular badge */}
                {pkg.popular && (
                  <span
                    className="absolute -top-2.5 left-4 text-xs font-black px-2.5 py-0.5 rounded-full text-[#0a0a0f]"
                    style={{ background: "linear-gradient(90deg, #c9a84c, #f0d080)" }}
                  >
                    人気No.1
                  </span>
                )}

                {/* Left: points info */}
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-[#e8e0d0]">
                    {total.toLocaleString()}
                    <span className="text-sm font-bold ml-0.5 text-[#c9a84c]">P</span>
                  </span>
                  {pkg.bonusPoints > 0 && (
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(201,168,76,0.15)", color: "#c9a84c" }}
                    >
                      +{pkg.bonusPoints.toLocaleString()}P ボーナス
                    </span>
                  )}
                </div>

                {/* Right: price + buy */}
                <div className="flex items-center gap-3 ml-4">
                  <span className="text-sm text-[#e8e0d0]/50">
                    ¥{pkg.price.toLocaleString()}
                  </span>
                  <button
                    onClick={() => handlePurchase(pkg.id, total, pkg)}
                    disabled={isPurchased}
                    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-black transition-all duration-300 cursor-pointer ${
                      isPurchased
                        ? "bg-green-500/20 text-green-400 border border-green-400/30"
                        : "bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-[#0a0a0f] hover:from-[#f0d080] hover:to-[#c9a84c]"
                    }`}
                  >
                    {isPurchased ? (
                      <>
                        <i className="ri-check-line mr-1" />
                        付与完了
                      </>
                    ) : (
                      "購入する"
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Close */}
        <div className="px-6 pb-6 text-center">
          <button
            onClick={onClose}
            className="whitespace-nowrap text-sm text-[#e8e0d0]/30 hover:text-[#e8e0d0]/60 transition-colors cursor-pointer"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
