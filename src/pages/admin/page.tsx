import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/feature/Header";
import {
  getPointCharges,
  getAdminOrders,
  syncShippingOrders,
  updateOrderStatus,
  deleteOrder,
  getRevenueSummary,
  type PointChargeRecord,
  type AdminOrder,
} from "@/mocks/adminData";

type Tab = "revenue" | "orders";

const monthLabels: Record<string, string> = {
  "2026-01": "1月", "2026-02": "2月", "2026-03": "3月", "2026-04": "4月",
  "2026-05": "5月", "2026-06": "6月", "2026-07": "7月", "2026-08": "8月",
  "2026-09": "9月", "2026-10": "10月", "2026-11": "11月", "2026-12": "12月",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function StatusBadge({ status }: { status: AdminOrder["status"] }) {
  const config = {
    confirmed: { bg: "rgba(201,168,76,0.12)", color: "#c9a84c", label: "未発送" },
    shipped: { bg: "rgba(96,192,255,0.12)", color: "#60c0ff", label: "発送済" },
    delivered: { bg: "rgba(80,210,120,0.12)", color: "#50d278", label: "配達完了" },
  };
  const c = config[status];
  return (
    <span
      className="text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
      style={{ background: c.bg, color: c.color }}
    >
      {c.label}
    </span>
  );
}

export default function AdminPage() {
  const { isLoggedIn, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("revenue");
  const [charges, setCharges] = useState<PointChargeRecord[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [orderFilter, setOrderFilter] = useState<"all" | "pending" | "shipped" | "delivered">("all");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminOrder | null>(null);

  // Redirect non-admin
  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    if (!isAdmin) {
      navigate("/mypage");
      return;
    }
  }, [isLoggedIn, isAdmin, navigate]);

  // Load data
  useEffect(() => {
    setCharges(getPointCharges());
    setOrders(syncShippingOrders());
  }, []);

  const summary = useMemo(() => getRevenueSummary(), [charges, orders]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const handleShip = (id: string) => {
    const updated = updateOrderStatus(id, "shipped", new Date().toISOString());
    if (updated) {
      setOrders(getAdminOrders());
    }
  };

  const handleDeliver = (id: string) => {
    const updated = updateOrderStatus(id, "delivered");
    if (updated) {
      setOrders(getAdminOrders());
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteOrder(deleteTarget.id);
    setOrders(getAdminOrders());
    setDeleteTarget(null);
  };

  // Monthly chart data (last 6 months)
  const chartMonths = useMemo(() => {
    const all = Object.keys(summary.monthlyRevenue).sort();
    const last6 = all.slice(-6);
    const maxVal = Math.max(...last6.map((m) => summary.monthlyRevenue[m] || 0), 1);
    return last6.map((m) => ({
      month: monthLabels[m] || m,
      value: summary.monthlyRevenue[m] || 0,
      height: ((summary.monthlyRevenue[m] || 0) / maxVal) * 100,
    }));
  }, [summary]);

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0]">
      <Header />

      {/* Delete confirmation overlay */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(6px)" }}
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 text-center"
            style={{
              background: "linear-gradient(160deg, #12101e, #1a1530)",
              border: "1px solid rgba(201,168,76,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <i className="ri-alert-line text-3xl text-red-400 mb-3 block" />
            <h3 className="text-base font-black text-[#e8e0d0] mb-2">注文を削除しますか？</h3>
            <p className="text-xs text-[#e8e0d0]/40 mb-6">
              注文番号 {deleteTarget.orderNumber} を削除します。<br />
              この操作は取り消せません。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="whitespace-nowrap flex-1 py-2.5 rounded-full text-sm font-bold text-[#e8e0d0]/60 border border-[#ffffff]/10 hover:text-[#e8e0d0] hover:border-[#ffffff]/20 transition-all cursor-pointer"
              >
                キャンセル
              </button>
              <button
                onClick={handleDelete}
                className="whitespace-nowrap flex-1 py-2.5 rounded-full text-sm font-black text-[#0a0a0f] bg-red-500 hover:bg-red-400 transition-all cursor-pointer"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
            <div>
              <p className="text-[#c9a84c] text-xs tracking-widest mb-1">ADMIN DASHBOARD</p>
              <h1 className="text-2xl sm:text-3xl font-black text-[#e8e0d0]">
                運営管理ページ
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/mypage"
                className="whitespace-nowrap flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-[#e8e0d0]/60 border border-[#ffffff]/10 hover:text-[#c9a84c] hover:border-[#c9a84c]/30 transition-all cursor-pointer"
              >
                <i className="ri-user-line" />
                マイページへ
              </Link>
              <button
                onClick={logout}
                className="whitespace-nowrap flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-[#e8e0d0]/60 border border-[#ffffff]/10 hover:text-red-400 hover:border-red-400/30 transition-all cursor-pointer"
              >
                <i className="ri-logout-box-line" />
                ログアウト
              </button>
            </div>
          </div>

          {/* ── Summary Cards ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {[
              { label: "総売上", value: `¥${summary.totalRevenue.toLocaleString()}`, icon: "ri-money-cny-circle-line", color: "#c9a84c" },
              { label: "本日売上", value: `¥${summary.todayRevenue.toLocaleString()}`, icon: "ri-calendar-check-line", color: "#f0d080" },
              { label: "チャージ件数", value: `${summary.totalCharges.toLocaleString()}件`, icon: "ri-copper-coin-line", color: "#60c0ff" },
              { label: "郵送注文", value: `${summary.pendingOrders}件 未発送`, icon: "ri-truck-line", color: "#ff6b35" },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl p-4 sm:p-5"
                style={{
                  background: "linear-gradient(135deg, #12101e, #1a1530)",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ background: `${card.color}15` }}
                  >
                    <i className={`${card.icon} text-sm`} style={{ color: card.color }} />
                  </div>
                  <span className="text-xs text-[#e8e0d0]/40">{card.label}</span>
                </div>
                <p className="text-lg sm:text-xl font-black" style={{ color: card.color }}>
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* ── Monthly Revenue Chart ── */}
          {chartMonths.length > 0 && (
            <div
              className="rounded-xl p-5 mb-8"
              style={{
                background: "linear-gradient(135deg, #12101e, #1a1530)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <h2 className="text-sm font-black text-[#e8e0d0] mb-4">月別売上推移</h2>
              <div className="flex items-end gap-3 sm:gap-4 h-32">
                {chartMonths.map((m) => (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-1.5">
                    <div className="w-full relative h-24 flex items-end">
                      <div
                        className="w-full rounded-t-md transition-all duration-500"
                        style={{
                          height: `${m.height}%`,
                          background: "linear-gradient(to top, #c9a84c, #f0d080)",
                          minHeight: 4,
                        }}
                      />
                    </div>
                    <span className="text-[0.65rem] text-[#e8e0d0]/40 whitespace-nowrap">
                      {m.month}
                    </span>
                    <span className="text-[0.6rem] text-[#c9a84c]/60 font-bold whitespace-nowrap">
                      ¥{(m.value / 10000).toFixed(1)}万
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Tab Navigation ── */}
          <div className="flex items-center gap-1 mb-6 bg-[#12101e] rounded-full p-1 border border-[#ffffff]/05 w-fit">
            {([
              { key: "revenue" as Tab, label: "売上・チャージ履歴" },
              { key: "orders" as Tab, label: "カード郵送管理" },
            ]).map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                  tab === t.key
                    ? "bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-[#0a0a0f]"
                    : "text-[#e8e0d0]/40 hover:text-[#c9a84c]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* ── Revenue Tab ── */}
          {tab === "revenue" && (
            <div>
              {charges.length === 0 ? (
                <div className="text-center py-16">
                  <i className="ri-inbox-line text-3xl text-[#c9a84c]/20 mb-3 block" />
                  <p className="text-sm text-[#e8e0d0]/30">チャージ履歴がありません</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {charges.map((charge) => (
                    <div
                      key={charge.id}
                      className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 rounded-xl transition-all duration-200 hover:bg-[#ffffff]/[0.02]"
                      style={{
                        background: "linear-gradient(135deg, #12101e, #1a1530)",
                        border: "1px solid rgba(255,255,255,0.07)",
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: "rgba(201,168,76,0.1)" }}
                      >
                        <i className="ri-copper-coin-line text-lg text-[#c9a84c]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="text-sm font-bold text-[#e8e0d0] truncate">
                            {charge.userName}
                          </span>
                          <span className="text-xs text-[#e8e0d0]/30 hidden sm:inline">
                            {charge.userEmail}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-[#c9a84c]">{charge.packageName}</span>
                          <span className="text-xs text-[#e8e0d0]/20">|</span>
                          <span className="text-xs text-[#e8e0d0]/40">
                            {charge.orderNumber}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-black text-[#c9a84c]">
                          ¥{charge.price.toLocaleString()}
                        </p>
                        <p className="text-[0.65rem] text-[#e8e0d0]/30">
                          {formatDate(charge.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Orders Tab ── */}
          {tab === "orders" && (
            <div>
              {/* Filter pills */}
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                {([
                  { key: "all" as const, label: "すべて", count: orders.length },
                  { key: "pending" as const, label: "未発送", count: orders.filter((o) => o.status === "confirmed").length },
                  { key: "shipped" as const, label: "発送済", count: orders.filter((o) => o.status === "shipped").length },
                  { key: "delivered" as const, label: "配達完了", count: orders.filter((o) => o.status === "delivered").length },
                ]).map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setOrderFilter(f.key)}
                    className={`whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      orderFilter === f.key
                        ? "bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-[#0a0a0f]"
                        : "text-[#e8e0d0]/40 border border-[#ffffff]/10 hover:text-[#e8e0d0] hover:border-[#ffffff]/20"
                    }`}
                  >
                    {f.label}
                    <span
                      className={`text-[0.65rem] px-1.5 py-0.5 rounded-full font-black ${
                        orderFilter === f.key
                          ? "bg-[#0a0a0f]/15 text-[#0a0a0f]/70"
                          : "bg-[#ffffff]/8 text-[#e8e0d0]/40"
                      }`}
                    >
                      {f.count}
                    </span>
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="text-center py-16">
                  <i className="ri-inbox-line text-3xl text-[#c9a84c]/20 mb-3 block" />
                  <p className="text-sm text-[#e8e0d0]/30">
                    {orderFilter === "all" ? "郵送注文がありません" : "該当する注文がありません"}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl overflow-hidden"
                      style={{
                        background: "linear-gradient(135deg, #12101e, #1a1530)",
                        border: "1px solid rgba(255,255,255,0.07)",
                      }}
                    >
                      {/* Order header row */}
                      <div className="px-4 sm:px-5 py-3.5 flex items-center gap-3 sm:gap-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: "rgba(96,192,255,0.1)" }}
                        >
                          <i className="ri-truck-line text-lg text-[#60c0ff]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className="text-sm font-bold text-[#e8e0d0]">
                              {order.orderNumber}
                            </span>
                            <StatusBadge status={order.status} />
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs text-[#e8e0d0]/40">
                              {order.userName} 様
                            </span>
                            <span className="text-xs text-[#e8e0d0]/20">|</span>
                            <span className="text-xs text-[#e8e0d0]/30">
                              {order.cards.length}枚
                            </span>
                            <span className="text-xs text-[#e8e0d0]/20">|</span>
                            <span className="text-xs text-[#e8e0d0]/30">
                              {formatDate(order.createdAt)}
                            </span>
                            {order.shippedAt && (
                              <>
                                <span className="text-xs text-[#e8e0d0]/20">|</span>
                                <span className="text-xs text-[#60c0ff]/60">
                                  発送: {formatDate(order.shippedAt).split(" ")[0]}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {/* Action buttons */}
                          {order.status === "confirmed" && (
                            <button
                              onClick={() => handleShip(order.id)}
                              className="whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-black text-[#0a0a0f] bg-[#60c0ff] hover:bg-[#8fd4ff] transition-all cursor-pointer"
                            >
                              <i className="ri-truck-line mr-1" />
                              発送済にする
                            </button>
                          )}
                          {order.status === "shipped" && (
                            <button
                              onClick={() => handleDeliver(order.id)}
                              className="whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-black text-[#0a0a0f] bg-[#50d278] hover:bg-[#7ae89a] transition-all cursor-pointer"
                            >
                              <i className="ri-checkbox-circle-line mr-1" />
                              配達完了
                            </button>
                          )}
                          <button
                            onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-full text-[#e8e0d0]/40 hover:text-[#e8e0d0] hover:bg-[#ffffff]/10 transition-all cursor-pointer"
                          >
                            <i className={`ri-arrow-down-s-line text-lg transition-transform ${expandedOrderId === order.id ? "rotate-180" : ""}`} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(order)}
                            className="w-7 h-7 flex items-center justify-center rounded-full text-[#e8e0d0]/30 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                          >
                            <i className="ri-delete-bin-line text-sm" />
                          </button>
                        </div>
                      </div>

                      {/* Expanded details */}
                      {expandedOrderId === order.id && (
                        <div
                          className="px-4 sm:px-5 pb-4"
                          style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                        >
                          {/* Cards */}
                          <div className="pt-3 mb-3">
                            <p className="text-xs text-[#e8e0d0]/40 mb-2">郵送カード</p>
                            <div className="flex flex-wrap gap-2">
                              {order.cards.map((card, i) => {
                                const rarityColor =
                                  card.rarity === "UR"
                                    ? "#ff6b35"
                                    : card.rarity === "SR"
                                    ? "#f0d060"
                                    : card.rarity === "R"
                                    ? "#60c0ff"
                                    : "#aaaaaa";
                                return (
                                  <div
                                    key={i}
                                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                                    style={{
                                      background: "rgba(255,255,255,0.03)",
                                      border: `1px solid ${rarityColor}22`,
                                    }}
                                  >
                                    <img
                                      src={card.image}
                                      alt={card.name}
                                      className="w-8 h-10 rounded object-cover object-top"
                                    />
                                    <div>
                                      <p className="text-xs font-bold text-[#e8e0d0]">
                                        {card.name}
                                      </p>
                                      <p
                                        className="text-[0.6rem] font-black"
                                        style={{ color: rarityColor }}
                                      >
                                        {card.rarity}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Address */}
                          <div className="rounded-lg p-3" style={{ background: "rgba(201,168,76,0.05)" }}>
                            <p className="text-xs text-[#c9a84c]/60 mb-1">お届け先住所</p>
                            <p className="text-sm text-[#e8e0d0]/80">
                              〒{order.address.postalCode}　{order.address.prefecture} {order.address.city} {order.address.street}
                            </p>
                            <p className="text-sm text-[#e8e0d0]/80 mt-0.5">
                              {order.address.name} 様
                            </p>
                            <p className="text-xs text-[#e8e0d0]/40 mt-0.5">
                              <i className="ri-phone-line mr-1" />
                              {order.address.phone}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}