import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/feature/Header";
import Footer from "@/components/feature/Footer";
import { useAuth } from "@/contexts/AuthContext";
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  validateAddressForm,
  prefectures,
  type Address,
  type AddressFormData,
} from "@/services/addressService";

type FormMode = "list" | "create" | "edit";

const emptyForm: AddressFormData = {
  label: "",
  name: "",
  postalCode: "",
  prefecture: "東京都",
  city: "",
  street: "",
  phone: "",
  isDefault: false,
};

export default function AddressPage() {
  const { user, isLoggedIn } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [mode, setMode] = useState<FormMode>("list");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressFormData>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 住所一覧を取得
  const loadAddresses = async () => {
    try {
      const data = await getAddresses();
      setAddresses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "住所の取得に失敗しました");
    }
  };

  useEffect(() => {
    if (isLoggedIn && user) {
      loadAddresses();
    }
  }, [isLoggedIn, user]);

  const handleSubmit = async () => {
    const validationErrors = validateAddressForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!user) return;
    setIsLoading(true);
    setError(null);

    try {
      const data: Omit<Address, "id"> = {
        label: form.label.trim() || "住所",
        name: form.name.trim(),
        postalCode: form.postalCode.trim(),
        prefecture: form.prefecture,
        city: form.city.trim(),
        street: form.street.trim(),
        phone: form.phone.trim(),
        isDefault: form.isDefault,
      };

      if (mode === "create") {
        await addAddress(data);
      } else if (mode === "edit" && editingId) {
        await updateAddress(editingId, data);
      }

      await loadAddresses();
      setMode("list");
      setEditingId(null);
      setForm(emptyForm);
      setErrors({});
    } catch (err) {
      if (err instanceof Error && err.message === "ADDRESS_LIMIT_EXCEEDED") {
        setError("住所は最大10件まで登録できます");
      } else {
        setError(err instanceof Error ? err.message : "操作に失敗しました");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (addr: Address) => {
    setForm({
      label: addr.label,
      name: addr.name,
      postalCode: addr.postalCode,
      prefecture: addr.prefecture,
      city: addr.city,
      street: addr.street,
      phone: addr.phone,
      isDefault: addr.isDefault,
    });
    setEditingId(addr.id);
    setMode("edit");
    setErrors({});
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await deleteAddress(id);
      await loadAddresses();
      setDeleteConfirmId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "削除に失敗しました");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    setError(null);
    try {
      await setDefaultAddress(id);
      await loadAddresses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "デフォルト設定に失敗しました");
    }
  };

  const handleCancel = () => {
    setMode("list");
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setError(null);
  };

  const atLimit = addresses.length >= 10;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0]">
      <Header />

      <main className="pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 md:px-6">
          {/* Page Header */}
          <div className="text-center mb-10">
            <p className="text-[#c9a84c] text-xs tracking-widest mb-2">ADDRESS</p>
            <h1 className="text-3xl sm:text-4xl font-black text-[#e8e0d0] mb-4">
              お届け先住所
            </h1>
            <p className="text-[#e8e0d0]/40 text-sm">
              カードの発送先などに使用する住所を管理します
            </p>
          </div>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-8 text-sm">
            <Link to="/mypage" className="text-[#e8e0d0]/40 hover:text-[#c9a84c] transition-colors cursor-pointer">
              マイページ
            </Link>
            <i className="ri-arrow-right-s-line text-[#e8e0d0]/20" />
            <span className="text-[#c9a84c]">お届け先住所</span>
          </div>

          {/* Login Required */}
          {!isLoggedIn && (
            <div
              className="rounded-2xl p-8 text-center mb-8"
              style={{
                background: "linear-gradient(135deg, #12101e, #1a1530)",
                border: "1px solid rgba(201,168,76,0.2)",
              }}
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(201,168,76,0.1)" }}
              >
                <i className="ri-map-pin-line text-2xl text-[#c9a84c]" />
              </div>
              <h2 className="text-xl font-black text-[#e8e0d0] mb-2">ログインが必要です</h2>
              <p className="text-[#e8e0d0]/40 text-sm mb-6">
                住所を管理するにはログインしてください。
              </p>
              <Link
                to="/login"
                className="whitespace-nowrap inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-sm cursor-pointer"
              >
                <i className="ri-login-box-line" />
                ログイン
              </Link>
            </div>
          )}

          {isLoggedIn && (
            <>
              {/* サービスエラーバナー */}
              {error && (
                <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                  {error}
                </div>
              )}

              {/* Form: Create / Edit */}
              {(mode === "create" || mode === "edit") && (
                <div
                  className="rounded-2xl overflow-hidden mb-8"
                  style={{
                    background: "linear-gradient(135deg, #12101e, #1a1530)",
                    border: "1px solid rgba(201,168,76,0.2)",
                  }}
                >
                  <div
                    className="px-6 py-4 flex items-center justify-between"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <h2 className="text-base font-black text-[#e8e0d0]">
                      {mode === "create" ? "新規住所登録" : "住所を編集"}
                    </h2>
                    <button
                      onClick={handleCancel}
                      className="w-8 h-8 flex items-center justify-center rounded-full text-[#e8e0d0]/40 hover:text-[#e8e0d0] hover:bg-[#ffffff]/10 transition-all cursor-pointer"
                    >
                      <i className="ri-close-line text-lg" />
                    </button>
                  </div>

                  <div className="p-6 flex flex-col gap-4">
                    {/* Label */}
                    <div>
                      <label className="block text-xs text-[#e8e0d0]/50 mb-1.5">
                        ラベル <span className="text-[#e8e0d0]/20">（任意）</span>
                      </label>
                      <input
                        type="text"
                        value={form.label}
                        onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                        placeholder="例: 自宅、職場"
                        className="w-full bg-[#0a0a0f] border border-[#ffffff]/10 rounded-xl px-4 py-2.5 text-sm text-[#e8e0d0] placeholder-[#e8e0d0]/20 outline-none focus:border-[#c9a84c]/50 transition-colors"
                      />
                    </div>

                    {/* Name */}
                    <div>
                      <label className="block text-xs text-[#e8e0d0]/50 mb-1.5">
                        氏名 <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="山田 太郎"
                        className="w-full bg-[#0a0a0f] border border-[#ffffff]/10 rounded-xl px-4 py-2.5 text-sm text-[#e8e0d0] placeholder-[#e8e0d0]/20 outline-none focus:border-[#c9a84c]/50 transition-colors"
                      />
                      {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                    </div>

                    {/* Postal Code */}
                    <div>
                      <label className="block text-xs text-[#e8e0d0]/50 mb-1.5">
                        郵便番号 <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.postalCode}
                        onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
                        placeholder="123-4567"
                        className="w-full bg-[#0a0a0f] border border-[#ffffff]/10 rounded-xl px-4 py-2.5 text-sm text-[#e8e0d0] placeholder-[#e8e0d0]/20 outline-none focus:border-[#c9a84c]/50 transition-colors"
                      />
                      {errors.postalCode && (
                        <p className="text-red-400 text-xs mt-1">{errors.postalCode}</p>
                      )}
                    </div>

                    {/* Prefecture + City */}
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="sm:w-40 flex-shrink-0">
                        <label className="block text-xs text-[#e8e0d0]/50 mb-1.5">
                          都道府県 <span className="text-red-400">*</span>
                        </label>
                        <select
                          value={form.prefecture}
                          onChange={(e) => setForm((f) => ({ ...f, prefecture: e.target.value }))}
                          className="w-full bg-[#0a0a0f] border border-[#ffffff]/10 rounded-xl px-4 py-2.5 text-sm text-[#e8e0d0] outline-none focus:border-[#c9a84c]/50 transition-colors cursor-pointer appearance-none"
                          style={{ backgroundImage: "none" }}
                        >
                          {prefectures.map((p) => (
                            <option key={p} value={p} className="bg-[#0a0a0f]">
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs text-[#e8e0d0]/50 mb-1.5">
                          市区町村 <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={form.city}
                          onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                          placeholder="渋谷区 神宮前"
                          className="w-full bg-[#0a0a0f] border border-[#ffffff]/10 rounded-xl px-4 py-2.5 text-sm text-[#e8e0d0] placeholder-[#e8e0d0]/20 outline-none focus:border-[#c9a84c]/50 transition-colors"
                        />
                        {errors.city && <p className="text-red-400 text-xs mt-1">{errors.city}</p>}
                      </div>
                    </div>

                    {/* Street */}
                    <div>
                      <label className="block text-xs text-[#e8e0d0]/50 mb-1.5">
                        番地・建物名 <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.street}
                        onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
                        placeholder="1-2-3 オリパマンション 101号室"
                        className="w-full bg-[#0a0a0f] border border-[#ffffff]/10 rounded-xl px-4 py-2.5 text-sm text-[#e8e0d0] placeholder-[#e8e0d0]/20 outline-none focus:border-[#c9a84c]/50 transition-colors"
                      />
                      {errors.street && (
                        <p className="text-red-400 text-xs mt-1">{errors.street}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs text-[#e8e0d0]/50 mb-1.5">
                        電話番号 <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="090-1234-5678"
                        className="w-full bg-[#0a0a0f] border border-[#ffffff]/10 rounded-xl px-4 py-2.5 text-sm text-[#e8e0d0] placeholder-[#e8e0d0]/20 outline-none focus:border-[#c9a84c]/50 transition-colors"
                      />
                      {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                    </div>

                    {/* Default checkbox */}
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                          form.isDefault
                            ? "bg-[#c9a84c] border-[#c9a84c]"
                            : "border-[#ffffff]/20 hover:border-[#c9a84c]/50"
                        }`}
                        onClick={() => setForm((f) => ({ ...f, isDefault: !f.isDefault }))}
                      >
                        {form.isDefault && <i className="ri-check-line text-xs text-[#0a0a0f]" />}
                      </div>
                      <span className="text-sm text-[#e8e0d0]/70">デフォルトの住所に設定する</span>
                    </label>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="whitespace-nowrap flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-full font-black text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] transition-all duration-300 text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-[#0a0a0f]/30 border-t-[#0a0a0f] rounded-full animate-spin" />
                            保存中...
                          </>
                        ) : (
                          <>
                            <i className="ri-save-line" />
                            {mode === "create" ? "登録する" : "保存する"}
                          </>
                        )}
                      </button>
                      <button
                        onClick={handleCancel}
                        disabled={isLoading}
                        className="whitespace-nowrap flex-1 px-6 py-3 rounded-full font-bold text-[#e8e0d0]/60 border border-[#ffffff]/10 text-sm cursor-pointer hover:text-[#e8e0d0] hover:border-[#ffffff]/20 transition-all disabled:opacity-50"
                      >
                        キャンセル
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* List View */}
              {mode === "list" && (
                <>
                  {/* 上限メッセージ */}
                  {atLimit && (
                    <div className="mb-4 p-3 rounded-xl bg-[#c9a84c]/10 border border-[#c9a84c]/20 text-[#c9a84c] text-sm text-center">
                      住所は最大10件まで登録できます。不要な住所を削除してから追加してください。
                    </div>
                  )}

                  {/* Add button */}
                  <div className="flex justify-end mb-6">
                    <button
                      onClick={() => {
                        setForm(emptyForm);
                        setMode("create");
                        setErrors({});
                        setError(null);
                      }}
                      disabled={atLimit}
                      className="whitespace-nowrap flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] transition-all duration-300 text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <i className="ri-add-line" />
                      新規住所を追加
                    </button>
                  </div>

                  {/* Address Cards */}
                  {addresses.length === 0 ? (
                    <div className="text-center py-16">
                      <div
                        className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                        style={{ background: "rgba(201,168,76,0.1)" }}
                      >
                        <i className="ri-map-pin-line text-2xl text-[#c9a84c]/50" />
                      </div>
                      <p className="text-[#e8e0d0]/40 text-sm mb-2">
                        登録された住所がありません
                      </p>
                      <p className="text-[#e8e0d0]/20 text-xs mb-6">
                        「新規住所を追加」ボタンから住所を登録してください
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className="relative rounded-2xl overflow-hidden"
                          style={{
                            background: "linear-gradient(135deg, #12101e, #1a1530)",
                            border: addr.isDefault
                              ? "1px solid rgba(201,168,76,0.4)"
                              : "1px solid rgba(255,255,255,0.07)",
                          }}
                        >
                          {/* Default badge */}
                          {addr.isDefault && (
                            <div
                              className="absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-xs font-black text-[#0a0a0f]"
                              style={{ background: "linear-gradient(90deg, #c9a84c, #f0d080)" }}
                            >
                              デフォルト
                            </div>
                          )}

                          <div className="p-5 sm:p-6">
                            {/* Label + Name */}
                            <div className="flex items-center gap-2 mb-3">
                              <span
                                className="text-xs font-bold px-2 py-0.5 rounded"
                                style={{ background: "rgba(201,168,76,0.12)", color: "#c9a84c" }}
                              >
                                {addr.label}
                              </span>
                              <span className="text-sm font-bold text-[#e8e0d0]">{addr.name}</span>
                            </div>

                            {/* Address */}
                            <div className="space-y-1 mb-4">
                              <p className="text-sm text-[#e8e0d0]/70">〒{addr.postalCode}</p>
                              <p className="text-sm text-[#e8e0d0]/70">
                                {addr.prefecture} {addr.city}
                              </p>
                              <p className="text-sm text-[#e8e0d0]/70">{addr.street}</p>
                              <p className="text-sm text-[#e8e0d0]/50">
                                <i className="ri-phone-line mr-1 text-xs" />
                                {addr.phone}
                              </p>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap items-center gap-2">
                              {!addr.isDefault && (
                                <button
                                  onClick={() => handleSetDefault(addr.id)}
                                  className="whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold text-[#c9a84c] border border-[#c9a84c]/25 hover:bg-[#c9a84c]/10 transition-all cursor-pointer"
                                >
                                  デフォルトに設定
                                </button>
                              )}
                              <button
                                onClick={() => handleEdit(addr)}
                                className="whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold text-[#e8e0d0]/50 border border-[#ffffff]/10 hover:text-[#e8e0d0] hover:border-[#ffffff]/25 transition-all cursor-pointer"
                              >
                                <i className="ri-pencil-line mr-1" />
                                編集
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(addr.id)}
                                className="whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold text-red-400/50 border border-red-400/15 hover:text-red-400 hover:border-red-400/30 transition-all cursor-pointer"
                              >
                                <i className="ri-delete-bin-line mr-1" />
                                削除
                              </button>
                            </div>
                          </div>

                          {/* Delete confirmation overlay */}
                          {deleteConfirmId === addr.id && (
                            <div
                              className="absolute inset-0 flex items-center justify-center"
                              style={{ background: "rgba(10,10,15,0.92)" }}
                            >
                              <div className="text-center px-6">
                                <p className="text-sm text-[#e8e0d0] mb-1">この住所を削除しますか？</p>
                                <p className="text-xs text-[#e8e0d0]/40 mb-4">
                                  {addr.label} / {addr.name}
                                </p>
                                <div className="flex gap-2 justify-center">
                                  <button
                                    onClick={() => handleDelete(addr.id)}
                                    disabled={isLoading}
                                    className="whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold text-[#0a0a0f] bg-gradient-to-r from-red-500 to-red-400 hover:from-red-400 hover:to-red-500 transition-all cursor-pointer disabled:opacity-50"
                                  >
                                    {isLoading ? "削除中..." : "削除する"}
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    disabled={isLoading}
                                    className="whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold text-[#e8e0d0]/60 border border-[#ffffff]/10 hover:text-[#e8e0d0] transition-all cursor-pointer"
                                  >
                                    キャンセル
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
