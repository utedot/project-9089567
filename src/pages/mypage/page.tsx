import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/feature/Header";
import Footer from "@/components/feature/Footer";
import { useAuth } from "@/contexts/AuthContext";
import PointPurchaseModal from "./components/PointPurchaseModal";
import ShippingModal from "./components/ShippingModal";
import type { CardData } from "@/mocks/cardData";
import { rarityConfig } from "@/mocks/cardData";

type FilterRarity = "ALL" | "UR" | "SR" | "R" | "N";

export default function MyPage() {
  const { user, isLoggedIn, points } = useAuth();
  const [collection, setCollection] = useState<CardData[]>([]);
  const [filter, setFilter] = useState<FilterRarity>("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "rarity">("newest");
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  // Card selection state
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [showShippingModal, setShowShippingModal] = useState(false);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("oripa-collection") ?? "[]");
    setCollection(stored);
  }, []);

  const filtered = collection
    .filter((c) => filter === "ALL" || c.rarity === filter)
    .sort((a, b) => {
      if (sortBy === "rarity") {
        const order = { UR: 0, SR: 1, R: 2, N: 3 };
        return order[a.rarity] - order[b.rarity];
      }
      return 0;
    });

  // Filtered indices map: filteredIndex -> originalIndex
  const filteredOriginalIndices = filtered.map((card) =>
    collection.indexOf(card)
  );

  const stats = {
    total: collection.length,
    ur: collection.filter((c) => c.rarity === "UR").length,
    sr: collection.filter((c) => c.rarity === "SR").length,
    r: collection.filter((c) => c.rarity === "R").length,
    n: collection.filter((c) => c.rarity === "N").length,
  };

  const clearCollection = () => {
    localStorage.removeItem("oripa-collection");
    setCollection([]);
  };

  const toggleSelectMode = () => {
    setIsSelectMode((v) => !v);
    setSelectedIndices(new Set());
  };

  const toggleCard = (originalIdx: number) => {
    setSelectedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(originalIdx)) next.delete(originalIdx);
      else next.add(originalIdx);
      return next;
    });
  };

  const selectAll = () => {
    const allVisible = new Set(filteredOriginalIndices);
    setSelectedIndices(allVisible);
  };

  const clearSelection = () => setSelectedIndices(new Set());

  const selectedCards = Array.from(selectedIndices).map((i) => collection[i]);
  const selectedIndicesArr = Array.from(selectedIndices);

  const handleShippingConfirm = (removedIndices: number[]) => {
    const sortedDesc = [...removedIndices].sort((a, b) => b - a);
    const updated = [...collection];
    sortedDesc.forEach((i) => updated.splice(i, 1));
    localStorage.setItem("oripa-collection", JSON.stringify(updated));
    setCollection(updated);
    setSelectedIndices(new Set());
    setIsSelectMode(false);
    setShowShippingModal(false);
  };

  const allVisibleSelected =
    filteredOriginalIndices.length > 0 &&
    filteredOriginalIndices.every((i) => selectedIndices.has(i));

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0]">
      <Header />

      {showPurchaseModal && <PointPurchaseModal onClose={() => setShowPurchaseModal(false)} />}
      {showShippingModal && (
        <ShippingModal
          selectedCards={selectedCards}
          selectedIndices={selectedIndicesArr}
          onConfirm={handleShippingConfirm}
          onClose={() => setShowShippingModal(false)}
        />
      )}

      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {/* Page Header */}
          <div className="text-center mb-12">
            <p className="text-[#c9a84c] text-xs tracking-widest mb-2">MY PAGE</p>
            <h1 className="text-3xl sm:text-4xl font-black text-[#e8e0d0] mb-4">マイページ</h1>
            <p className="text-[#e8e0d0]/40 text-sm">あなたのコレクションを確認しよう</p>
          </div>

          {/* Login Required */}
          {!isLoggedIn && (
            <div
              className="max-w-lg mx-auto mb-12 rounded-2xl p-8 text-center"
              style={{
                background: "linear-gradient(135deg, #12101e, #1a1530)",
                border: "1px solid rgba(201,168,76,0.2)",
              }}
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(201,168,76,0.1)" }}
              >
                <i className="ri-shield-keyhole-line text-2xl text-[#c9a84c]" />
              </div>
              <h2 className="text-xl font-black text-[#e8e0d0] mb-2">ログインが必要です</h2>
              <p className="text-[#e8e0d0]/40 text-sm mb-6">
                マイページを利用するには、ログインまたは新規登録が必要です。
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/login"
                  className="whitespace-nowrap inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-sm cursor-pointer"
                >
                  <i className="ri-login-box-line" />
                  ログイン
                </Link>
                <Link
                  to="/signup"
                  className="whitespace-nowrap inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-[#e8e0d0] border border-[#ffffff]/15 text-sm cursor-pointer hover:border-[#c9a84c]/50 hover:text-[#c9a84c] transition-all duration-300"
                >
                  <i className="ri-user-add-line" />
                  新規登録
                </Link>
              </div>
            </div>
          )}

          {/* User Card */}
          {isLoggedIn && (
            <>
              <div
                className="max-w-3xl mx-auto mb-6 rounded-2xl p-6 sm:p-8"
                style={{
                  background: "linear-gradient(135deg, #12101e, #1a1530)",
                  border: "1px solid rgba(201,168,76,0.2)",
                }}
              >
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #c9a84c, #f0d080)" }}
                  >
                    <i className="ri-user-line text-3xl text-[#0a0a0f]" />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h2 className="text-xl font-black text-[#e8e0d0] mb-1">{user?.name}</h2>
                    <p className="text-[#e8e0d0]/40 text-sm mb-4">累計 {stats.total} 枚獲得</p>
                    <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                      {[
                        { label: "総引き数", value: stats.total, color: "#e8e0d0" },
                        { label: "UR", value: stats.ur, color: rarityConfig.UR.color },
                        { label: "SR", value: stats.sr, color: rarityConfig.SR.color },
                        { label: "R", value: stats.r, color: rarityConfig.R.color },
                        { label: "N", value: stats.n, color: rarityConfig.N.color },
                      ].map((s) => (
                        <div
                          key={s.label}
                          className="flex flex-col items-center px-4 py-2 rounded-xl"
                          style={{ background: "rgba(255,255,255,0.03)" }}
                        >
                          <span className="text-xl font-black" style={{ color: s.color }}>
                            {s.value}
                          </span>
                          <span className="text-xs text-[#e8e0d0]/40">{s.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Points Balance Card */}
              <div
                className="max-w-3xl mx-auto mb-6 rounded-2xl overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, #1a1408, #2a2010)",
                  border: "1px solid rgba(201,168,76,0.35)",
                }}
              >
                <div className="px-6 py-5 flex flex-col sm:flex-row items-center gap-5">
                  {/* Icon */}
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #c9a84c, #f0d080)" }}
                  >
                    <i className="ri-copper-coin-line text-2xl text-[#0a0a0f]" />
                  </div>

                  {/* Balance */}
                  <div className="flex-1 text-center sm:text-left">
                    <p className="text-[#c9a84c]/70 text-xs tracking-widest mb-1">ポイント残高</p>
                    <div className="flex items-baseline gap-1.5 justify-center sm:justify-start">
                      <span className="text-4xl font-black text-[#f0d080]">
                        {points.toLocaleString()}
                      </span>
                      <span className="text-lg font-bold text-[#c9a84c]">P</span>
                    </div>
                    <p className="text-[#e8e0d0]/30 text-xs mt-1">
                      1P = ¥1相当　／　ガチャの価格分のポイントで1回プレイ可能
                    </p>
                  </div>

                  {/* Charge button */}
                  <button
                    onClick={() => setShowPurchaseModal(true)}
                    className="whitespace-nowrap flex items-center gap-2 px-6 py-3 rounded-full font-black text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] transition-all duration-300 text-sm cursor-pointer"
                  >
                    <i className="ri-add-circle-line text-base" />
                    チャージする
                  </button>
                </div>

                {/* Usage hint */}
                <div
                  className="px-6 py-3 flex flex-wrap gap-4"
                  style={{ borderTop: "1px solid rgba(201,168,76,0.12)" }}
                >
                  {[
                    { label: "ドラゴン伝説", cost: 500 },
                    { label: "銀河スター", cost: 300 },
                    { label: "幻影剣士", cost: 800 },
                    { label: "桜夢幻", cost: 400 },
                    { label: "雷神覚醒", cost: 1000 },
                  ].map((pack) => (
                    <div key={pack.label} className="flex items-center gap-1.5">
                      <i className="ri-sparkling-line text-xs text-[#c9a84c]/60" />
                      <span className="text-xs text-[#e8e0d0]/40">{pack.label}</span>
                      <span className="text-xs font-bold text-[#c9a84c]/60">
                        {pack.cost.toLocaleString()}P
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Links */}
              <div className="max-w-3xl mx-auto mb-12">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <Link
                    to="/mypage/address"
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 hover:bg-[#ffffff]/5 cursor-pointer"
                    style={{
                      background: "linear-gradient(135deg, #12101e, #1a1530)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(201,168,76,0.1)" }}
                    >
                      <i className="ri-map-pin-line text-lg text-[#c9a84c]" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#e8e0d0]">お届け先住所</p>
                      <p className="text-xs text-[#e8e0d0]/30">登録・変更・削除</p>
                    </div>
                  </Link>

                  <Link
                    to="/gacha"
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 hover:bg-[#ffffff]/5 cursor-pointer"
                    style={{
                      background: "linear-gradient(135deg, #12101e, #1a1530)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(201,168,76,0.1)" }}
                    >
                      <i className="ri-flashlight-line text-lg text-[#c9a84c]" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#e8e0d0]">ガチャを引く</p>
                      <p className="text-xs text-[#e8e0d0]/30">カードを獲得しよう</p>
                    </div>
                  </Link>

                  <div
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl opacity-50 cursor-not-allowed"
                    style={{
                      background: "linear-gradient(135deg, #12101e, #1a1530)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(201,168,76,0.1)" }}
                    >
                      <i className="ri-history-line text-lg text-[#c9a84c]" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#e8e0d0]">購入履歴</p>
                      <p className="text-xs text-[#e8e0d0]/30">準備中</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── Collection Header ── */}
          <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <h2 className="text-xl font-black text-[#e8e0d0]">
              コレクション{" "}
              <span className="text-[#e8e0d0]/40 font-normal text-base">
                ({filtered.length}枚)
              </span>
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Ship button — only when logged in and has cards */}
              {isLoggedIn && collection.length > 0 && (
                <button
                  onClick={toggleSelectMode}
                  className={`whitespace-nowrap flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isSelectMode
                      ? "bg-red-500/15 text-red-400 border border-red-400/30"
                      : "text-[#c9a84c] border border-[#c9a84c]/30 hover:bg-[#c9a84c]/10"
                  }`}
                >
                  <i className={isSelectMode ? "ri-close-line" : "ri-send-plane-line"} />
                  {isSelectMode ? "選択解除" : "カードを郵送する"}
                </button>
              )}

              {/* Select All toggle — only in select mode */}
              {isSelectMode && filtered.length > 0 && (
                <button
                  onClick={allVisibleSelected ? clearSelection : selectAll}
                  className="whitespace-nowrap px-3 py-2 rounded-full text-xs font-bold text-[#e8e0d0]/50 border border-[#ffffff]/10 hover:text-[#e8e0d0] hover:border-[#ffffff]/20 transition-all cursor-pointer"
                >
                  {allVisibleSelected ? "全解除" : "全選択"}
                </button>
              )}

              {/* Rarity Filter */}
              <div className="flex items-center gap-1 bg-[#12101e] rounded-full p-1 border border-[#ffffff]/5">
                {(["ALL", "UR", "SR", "R", "N"] as FilterRarity[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setFilter(r)}
                    className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                      filter === r
                        ? "bg-[#c9a84c] text-[#0a0a0f]"
                        : "text-[#e8e0d0]/40 hover:text-[#c9a84c]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-[#12101e] border border-[#ffffff]/10 text-[#e8e0d0]/60 text-xs rounded-full px-3 py-1.5 cursor-pointer outline-none"
              >
                <option value="newest">最新順</option>
                <option value="rarity">レア度順</option>
              </select>
            </div>
          </div>

          {/* Selection mode hint */}
          {isSelectMode && (
            <div
              className="mb-4 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs"
              style={{
                background: "rgba(201,168,76,0.06)",
                border: "1px solid rgba(201,168,76,0.15)",
              }}
            >
              <i className="ri-hand-coin-line text-[#c9a84c]" />
              <span className="text-[#e8e0d0]/60">
                郵送したいカードをタップして選択してください。複数選択できます。
              </span>
            </div>
          )}

          {/* Empty State */}
          {collection.length === 0 && (
            <div className="text-center py-20">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ background: "rgba(201,168,76,0.1)" }}
              >
                <i className="ri-inbox-line text-3xl text-[#c9a84c]/50" />
              </div>
              <p className="text-[#e8e0d0]/40 text-base mb-2">コレクションがまだありません</p>
              <p className="text-[#e8e0d0]/20 text-sm mb-6">ガチャを引いてカードを集めよう！</p>
              <Link
                to="/gacha"
                className="whitespace-nowrap inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-sm cursor-pointer"
              >
                <i className="ri-flashlight-line" />
                ガチャを引きに行く
              </Link>
            </div>
          )}

          {/* Card Grid */}
          {filtered.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {filtered.map((card, filteredIdx) => {
                const cfg = rarityConfig[card.rarity];
                const originalIdx = filteredOriginalIndices[filteredIdx];
                const isSelected = selectedIndices.has(originalIdx);

                return (
                  <div
                    key={filteredIdx}
                    onClick={() => isSelectMode && toggleCard(originalIdx)}
                    className={`relative rounded-xl overflow-hidden group transition-all duration-200 ${
                      isSelectMode
                        ? "cursor-pointer"
                        : "cursor-default hover:-translate-y-1"
                    } ${
                      isSelected
                        ? "ring-2 ring-[#c9a84c] scale-[0.97]"
                        : isSelectMode
                        ? "opacity-80 hover:opacity-100"
                        : ""
                    }`}
                    style={{
                      background: "linear-gradient(135deg, #12101e, #1a1530)",
                      border: isSelected
                        ? `2px solid ${cfg.color}`
                        : `1px solid ${cfg.color}33`,
                    }}
                  >
                    <div className="relative w-full aspect-[7/10] overflow-hidden">
                      <img
                        src={card.image}
                        alt={card.name}
                        className={`w-full h-full object-cover object-top transition-transform duration-500 ${
                          !isSelectMode ? "group-hover:scale-105" : ""
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b18] via-transparent to-transparent opacity-60" />

                      {/* Rarity badge */}
                      <div className="absolute top-1.5 right-1.5">
                        <span
                          className="text-xs font-black px-1.5 py-0.5 rounded"
                          style={{
                            background: `${cfg.color}22`,
                            color: cfg.color,
                            border: `1px solid ${cfg.color}44`,
                          }}
                        >
                          {card.rarity}
                        </span>
                      </div>

                      {/* Select overlay */}
                      {isSelectMode && (
                        <div
                          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
                            isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-60"
                          }`}
                          style={{
                            background: isSelected
                              ? "rgba(201,168,76,0.25)"
                              : "rgba(201,168,76,0.1)",
                          }}
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                              isSelected
                                ? "bg-[#c9a84c]"
                                : "bg-[#ffffff]/30 border-2 border-[#ffffff]/50"
                            }`}
                          >
                            {isSelected && (
                              <i className="ri-check-line text-sm text-[#0a0a0f] font-black" />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="text-[#e8e0d0] text-xs font-bold truncate">{card.name}</p>
                      <p className="text-[#e8e0d0]/30 text-xs">{card.type}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Clear button */}
          {collection.length > 0 && !isSelectMode && (
            <div className="text-center mt-10">
              <button
                onClick={clearCollection}
                className="whitespace-nowrap px-5 py-2 rounded-full text-xs text-[#e8e0d0]/30 border border-[#ffffff]/10 hover:text-red-400 hover:border-red-400/30 transition-all duration-300 cursor-pointer"
              >
                コレクションをリセット
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* ── Floating Action Bar (select mode) ── */}
      {isSelectMode && (
        <div
          className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4 pt-3"
          style={{
            background:
              "linear-gradient(to top, rgba(10,10,15,0.98) 60%, transparent)",
          }}
        >
          <div
            className="max-w-lg mx-auto flex items-center gap-3 px-4 py-3 rounded-2xl"
            style={{
              background: "linear-gradient(135deg, #1a1408, #2a2010)",
              border: "1px solid rgba(201,168,76,0.4)",
            }}
          >
            {/* Count */}
            <div className="flex-1">
              <p className="text-xs text-[#c9a84c]/70">選択中</p>
              <p className="text-xl font-black text-[#f0d080]">
                {selectedIndices.size}
                <span className="text-sm font-bold text-[#c9a84c] ml-1">枚</span>
              </p>
            </div>

            {/* Cancel */}
            <button
              onClick={toggleSelectMode}
              className="whitespace-nowrap px-4 py-2.5 rounded-full text-sm font-bold text-[#e8e0d0]/50 border border-[#ffffff]/10 hover:text-[#e8e0d0] hover:border-[#ffffff]/20 transition-all cursor-pointer"
            >
              キャンセル
            </button>

            {/* Ship */}
            <button
              disabled={selectedIndices.size === 0}
              onClick={() => {
                if (selectedIndices.size > 0) setShowShippingModal(true);
              }}
              className={`whitespace-nowrap flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-black transition-all duration-300 ${
                selectedIndices.size > 0
                  ? "text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] cursor-pointer"
                  : "text-[#0a0a0f]/40 bg-[#5a4a20]/50 cursor-not-allowed"
              }`}
            >
              <i className="ri-truck-line" />
              郵送する
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
