import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import type { CardData } from "@/mocks/cardData";
import { rarityConfig } from "@/mocks/cardData";
import { getAddresses, type Address } from "@/services/addressService";
import { createOrder, type ShippingOrder } from "@/mocks/orderData";
import { syncShippingOrders } from "@/mocks/adminData";
import { useAuth } from "@/contexts/AuthContext";

type Step = "review" | "confirm" | "success";

interface ShippingModalProps {
  selectedCards: CardData[];
  onConfirm: (removedIndices: number[]) => void;
  selectedIndices: number[];
  onClose: () => void;
}

export default function ShippingModal({
  selectedCards,
  selectedIndices,
  onConfirm,
  onClose,
}: ShippingModalProps) {
  const [step, setStep] = useState<Step>("review");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [order, setOrder] = useState<ShippingOrder | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    getAddresses().then((list) => {
      setAddresses(list);
      const def = list.find((a) => a.isDefault);
      if (def) setSelectedAddressId(def.id);
      else if (list.length > 0) setSelectedAddressId(list[0].id);
    }).catch(() => {
      // 取得失敗時は空リストのまま
    });
  }, [user]);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  const rarityOrder = { UR: 0, SR: 1, R: 2, N: 3 } as const;
  const sortedCards = [...selectedCards].sort(
    (a, b) => rarityOrder[a.rarity] - rarityOrder[b.rarity]
  );

  const handleConfirm = () => {
    if (!selectedAddress) return;
    const newOrder = createOrder(selectedCards, selectedAddress);
    setOrder(newOrder);
    // Sync to admin orders
    syncShippingOrders();
    onConfirm(selectedIndices);
    setStep("success");
  };

  const rarityCount = selectedCards.reduce(
    (acc, c) => ({ ...acc, [c.rarity]: (acc[c.rarity] ?? 0) + 1 }),
    {} as Record<string, number>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }}
      onClick={step !== "success" ? onClose : undefined}
    >
      <div
        className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col"
        style={{
          background: "linear-gradient(160deg, #12101e, #1a1530)",
          border: "1px solid rgba(201,168,76,0.25)",
          maxHeight: "92vh",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Step Indicator */}
        <div
          className="px-6 py-4 flex items-center justify-between flex-shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="flex items-center gap-3">
            {(["review", "confirm", "success"] as Step[]).map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                    step === s
                      ? "bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-[#0a0a0f]"
                      : step === "success" || (step === "confirm" && i === 0)
                      ? "bg-[#c9a84c]/30 text-[#c9a84c]"
                      : "bg-[#ffffff]/10 text-[#e8e0d0]/30"
                  }`}
                >
                  {(step === "success" && i < 2) || (step === "confirm" && i === 0) ? (
                    <i className="ri-check-line text-xs" />
                  ) : (
                    i + 1
                  )}
                </div>
                {i < 2 && (
                  <div
                    className={`w-6 h-px transition-colors ${
                      (step === "confirm" && i === 0) || step === "success"
                        ? "bg-[#c9a84c]/40"
                        : "bg-[#ffffff]/10"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#e8e0d0]/40">
              {step === "review" ? "内容確認" : step === "confirm" ? "最終確認" : "完了"}
            </span>
            {step !== "success" && (
              <button
                onClick={onClose}
                className="w-7 h-7 flex items-center justify-center rounded-full text-[#e8e0d0]/40 hover:text-[#e8e0d0] hover:bg-[#ffffff]/10 transition-all cursor-pointer"
              >
                <i className="ri-close-line" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 min-h-0">

          {/* ── STEP 1: Review ── */}
          {step === "review" && (
            <div className="p-6 flex flex-col gap-6">
              {/* Selected Cards */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-black text-[#e8e0d0]">
                    選択カード
                    <span className="ml-2 text-[#c9a84c]">{selectedCards.length}枚</span>
                  </h3>
                  <div className="flex items-center gap-2">
                    {(["UR", "SR", "R", "N"] as const).map((r) =>
                      rarityCount[r] ? (
                        <span
                          key={r}
                          className="text-xs font-bold px-1.5 py-0.5 rounded"
                          style={{
                            background: `${rarityConfig[r].color}18`,
                            color: rarityConfig[r].color,
                          }}
                        >
                          {r}×{rarityCount[r]}
                        </span>
                      ) : null
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {sortedCards.map((card, i) => {
                    const cfg = rarityConfig[card.rarity];
                    return (
                      <div
                        key={i}
                        className="relative rounded-lg overflow-hidden aspect-[7/10]"
                        style={{ border: `1px solid ${cfg.color}33` }}
                      >
                        <img
                          src={card.image}
                          alt={card.name}
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b18]/80 via-transparent to-transparent" />
                        <div className="absolute top-1 right-1">
                          <span
                            className="text-xs font-black px-1 py-0.5 rounded text-[0.6rem]"
                            style={{ background: `${cfg.color}30`, color: cfg.color }}
                          >
                            {card.rarity}
                          </span>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 px-1 pb-1">
                          <p className="text-white text-[0.55rem] font-bold truncate leading-tight">
                            {card.name}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Address Selection */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-black text-[#e8e0d0]">お届け先住所</h3>
                  <Link
                    to="/mypage/address"
                    className="text-xs text-[#c9a84c] hover:underline cursor-pointer"
                  >
                    <i className="ri-add-line mr-1" />
                    住所を追加
                  </Link>
                </div>

                {addresses.length === 0 ? (
                  <div
                    className="rounded-xl p-5 text-center"
                    style={{
                      background: "rgba(201,168,76,0.05)",
                      border: "1px dashed rgba(201,168,76,0.25)",
                    }}
                  >
                    <i className="ri-map-pin-line text-2xl text-[#c9a84c]/40 mb-2 block" />
                    <p className="text-sm text-[#e8e0d0]/50 mb-3">
                      住所が登録されていません
                    </p>
                    <Link
                      to="/mypage/address"
                      className="whitespace-nowrap inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] cursor-pointer"
                    >
                      <i className="ri-add-line" />
                      住所を登録する
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all ${
                          selectedAddressId === addr.id
                            ? "border border-[#c9a84c]/50"
                            : "border border-[#ffffff]/07 hover:border-[#ffffff]/15"
                        }`}
                        style={{
                          background:
                            selectedAddressId === addr.id
                              ? "rgba(201,168,76,0.07)"
                              : "rgba(255,255,255,0.02)",
                        }}
                      >
                        {/* Radio */}
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                            selectedAddressId === addr.id
                              ? "border-[#c9a84c]"
                              : "border-[#ffffff]/20"
                          }`}
                        >
                          {selectedAddressId === addr.id && (
                            <div className="w-2 h-2 rounded-full bg-[#c9a84c]" />
                          )}
                        </div>
                        <input
                          type="radio"
                          className="hidden"
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                        />
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className="text-xs font-bold px-1.5 py-0.5 rounded"
                              style={{ background: "rgba(201,168,76,0.12)", color: "#c9a84c" }}
                            >
                              {addr.label}
                            </span>
                            <span className="text-sm font-bold text-[#e8e0d0]">{addr.name}</span>
                            {addr.isDefault && (
                              <span className="text-xs text-[#c9a84c]/60">デフォルト</span>
                            )}
                          </div>
                          <p className="text-xs text-[#e8e0d0]/50">
                            〒{addr.postalCode}　{addr.prefecture} {addr.city} {addr.street}
                          </p>
                          <p className="text-xs text-[#e8e0d0]/30">
                            <i className="ri-phone-line mr-1" />
                            {addr.phone}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Demo Notice */}
              <div
                className="flex items-start gap-2 px-4 py-3 rounded-xl text-xs text-[#c9a84c]/60"
                style={{
                  background: "rgba(201,168,76,0.05)",
                  border: "1px solid rgba(201,168,76,0.12)",
                }}
              >
                <i className="ri-information-line flex-shrink-0 mt-0.5" />
                <span>
                  これはデモ用のシステムです。実際のカードの郵送は行われません。注文確定後、選択したカードはコレクションから削除されます。
                </span>
              </div>
            </div>
          )}

          {/* ── STEP 2: Confirm ── */}
          {step === "confirm" && selectedAddress && (
            <div className="p-6 flex flex-col gap-5">
              <h3 className="text-base font-black text-[#e8e0d0]">注文内容の最終確認</h3>

              {/* Summary */}
              <div
                className="rounded-xl p-4 flex flex-col gap-3"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#e8e0d0]/50">郵送枚数</span>
                  <span className="text-sm font-black text-[#c9a84c]">
                    {selectedCards.length}枚
                  </span>
                </div>
                <div
                  className="flex flex-wrap gap-1.5"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "0.75rem" }}
                >
                  {(["UR", "SR", "R", "N"] as const).map((r) =>
                    rarityCount[r] ? (
                      <span
                        key={r}
                        className="text-xs font-bold px-2 py-0.5 rounded"
                        style={{
                          background: `${rarityConfig[r].color}15`,
                          color: rarityConfig[r].color,
                        }}
                      >
                        {r} × {rarityCount[r]}枚
                      </span>
                    ) : null
                  )}
                </div>
              </div>

              {/* Address */}
              <div
                className="rounded-xl p-4"
                style={{
                  background: "rgba(201,168,76,0.06)",
                  border: "1px solid rgba(201,168,76,0.2)",
                }}
              >
                <p className="text-xs text-[#c9a84c]/70 mb-2">お届け先</p>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-xs font-bold px-1.5 py-0.5 rounded"
                    style={{ background: "rgba(201,168,76,0.15)", color: "#c9a84c" }}
                  >
                    {selectedAddress.label}
                  </span>
                  <span className="text-sm font-bold text-[#e8e0d0]">
                    {selectedAddress.name} 様
                  </span>
                </div>
                <p className="text-sm text-[#e8e0d0]/70">〒{selectedAddress.postalCode}</p>
                <p className="text-sm text-[#e8e0d0]/70">
                  {selectedAddress.prefecture} {selectedAddress.city}
                </p>
                <p className="text-sm text-[#e8e0d0]/70">{selectedAddress.street}</p>
                <p className="text-xs text-[#e8e0d0]/40 mt-1">
                  <i className="ri-phone-line mr-1" />
                  {selectedAddress.phone}
                </p>
              </div>

              <p className="text-xs text-red-400/60 flex items-start gap-1.5">
                <i className="ri-alert-line flex-shrink-0 mt-0.5" />
                注文確定後、選択した{selectedCards.length}枚のカードはコレクションから削除されます。
              </p>
            </div>
          )}

          {/* ── STEP 3: Success ── */}
          {step === "success" && order && (
            <div className="p-8 flex flex-col items-center text-center gap-5">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #c9a84c, #f0d080)",
                }}
              >
                <i className="ri-checkbox-circle-line text-4xl text-[#0a0a0f]" />
              </div>
              <div>
                <h3 className="text-xl font-black text-[#e8e0d0] mb-1">注文が完了しました！</h3>
                <p className="text-[#e8e0d0]/40 text-sm">カードを発送いたします</p>
              </div>

              {/* Order Number */}
              <div
                className="w-full rounded-xl p-4"
                style={{
                  background: "rgba(201,168,76,0.08)",
                  border: "1px solid rgba(201,168,76,0.2)",
                }}
              >
                <p className="text-xs text-[#c9a84c]/60 mb-1">注文番号</p>
                <p className="text-lg font-black text-[#f0d080] tracking-widest">
                  {order.orderNumber}
                </p>
              </div>

              {/* Details */}
              <div className="w-full flex flex-col gap-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#e8e0d0]/40">郵送カード</span>
                  <span className="text-[#e8e0d0] font-bold">{order.cards.length}枚</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#e8e0d0]/40">お届け先</span>
                  <span className="text-[#e8e0d0] font-bold">
                    {order.address.name} 様
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#e8e0d0]/40">住所</span>
                  <span className="text-[#e8e0d0]/70 text-xs text-right max-w-[60%]">
                    {order.address.prefecture} {order.address.city}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#e8e0d0]/25">
                {order.cards.length}枚のカードがコレクションから削除されました
              </p>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div
          className="px-6 py-4 flex gap-3 flex-shrink-0"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          {step === "review" && (
            <>
              <button
                onClick={onClose}
                className="whitespace-nowrap flex-1 py-3 rounded-full font-bold text-[#e8e0d0]/50 border border-[#ffffff]/10 text-sm cursor-pointer hover:text-[#e8e0d0] hover:border-[#ffffff]/20 transition-all"
              >
                キャンセル
              </button>
              <button
                disabled={!selectedAddress}
                onClick={() => setStep("confirm")}
                className={`whitespace-nowrap flex-1 py-3 rounded-full font-black text-sm transition-all ${
                  selectedAddress
                    ? "text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] cursor-pointer"
                    : "text-[#0a0a0f]/40 bg-[#5a4a20]/50 cursor-not-allowed"
                }`}
              >
                次へ　
                <i className="ri-arrow-right-line" />
              </button>
            </>
          )}
          {step === "confirm" && (
            <>
              <button
                onClick={() => setStep("review")}
                className="whitespace-nowrap flex-1 py-3 rounded-full font-bold text-[#e8e0d0]/50 border border-[#ffffff]/10 text-sm cursor-pointer hover:text-[#e8e0d0] hover:border-[#ffffff]/20 transition-all"
              >
                <i className="ri-arrow-left-line mr-1" />
                戻る
              </button>
              <button
                onClick={handleConfirm}
                className="whitespace-nowrap flex-[2] py-3 rounded-full font-black text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] text-sm cursor-pointer transition-all"
              >
                <i className="ri-truck-line mr-2" />
                注文を確定する
              </button>
            </>
          )}
          {step === "success" && (
            <button
              onClick={onClose}
              className="whitespace-nowrap w-full py-3 rounded-full font-black text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-sm cursor-pointer"
            >
              完了
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
