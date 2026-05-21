import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/feature/Header";
import Footer from "@/components/feature/Footer";
export default function LoginPage() {
  const { login, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isLoggedIn) {
    navigate("/mypage", { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      navigate("/mypage");
    } else {
      setError(result.error ?? "ログインに失敗しました");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0]">
      <Header />

      <main className="pt-24 pb-20 flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="w-full max-w-md mx-auto px-4">
          {/* Card */}
          <div
            className="rounded-2xl p-8 sm:p-10"
            style={{
              background: "linear-gradient(135deg, #12101e, #1a1530)",
              border: "1px solid rgba(201,168,76,0.2)",
            }}
          >
            {/* Header */}
            <div className="text-center mb-8">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "linear-gradient(135deg, #c9a84c, #f0d080)" }}
              >
                <i className="ri-shield-keyhole-line text-2xl text-[#0a0a0f]" />
              </div>
              <h1 className="text-2xl font-black text-[#e8e0d0] mb-1">ログイン</h1>
              <p className="text-[#e8e0d0]/40 text-sm">アカウントにサインインしよう</p>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-[#e8e0d0]/60 mb-2">メールアドレス</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                    <i className="ri-mail-line text-[#e8e0d0]/30 text-sm" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="your@email.com"
                    className="w-full bg-[#0a0a0f] border border-[#ffffff]/10 rounded-xl pl-10 pr-4 py-3 text-sm text-[#e8e0d0] placeholder-[#e8e0d0]/20 outline-none focus:border-[#c9a84c]/50 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#e8e0d0]/60 mb-2">パスワード</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                    <i className="ri-lock-line text-[#e8e0d0]/30 text-sm" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••"
                    className="w-full bg-[#0a0a0f] border border-[#ffffff]/10 rounded-xl pl-10 pr-4 py-3 text-sm text-[#e8e0d0] placeholder-[#e8e0d0]/20 outline-none focus:border-[#c9a84c]/50 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full whitespace-nowrap py-3.5 rounded-xl font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-sm cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-[#c9a84c]/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#0a0a0f]/30 border-t-[#0a0a0f] rounded-full animate-spin" />
                    ログイン中...
                  </>
                ) : (
                  <>
                    <i className="ri-login-box-line" />
                    ログイン
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-[#ffffff]/10" />
              <span className="text-xs text-[#e8e0d0]/30">または</span>
              <div className="flex-1 h-px bg-[#ffffff]/10" />
            </div>

            {/* Signup link */}
            <p className="text-center text-sm text-[#e8e0d0]/40">
              アカウントをお持ちでないですか？{" "}
              <Link
                to="/signup"
                className="text-[#c9a84c] font-bold hover:underline cursor-pointer"
              >
                新規登録
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}