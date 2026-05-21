import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { label: "ホーム", path: "/" },
  { label: "ガチャ", path: "/gacha" },
  { label: "マイページ", path: "/mypage" },
];

const adminNavItem = { label: "運営管理", path: "/admin" };

export default function Header() {
  const location = useLocation();
  const { user, isLoggedIn, isAdmin, points, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#0a0a0f]/95 backdrop-blur-md border-b border-[#c9a84c]/20"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 cursor-pointer">
          <img
            src="https://public.readdy.ai/ai/img_res/23de9f8e-3e37-4bb1-bd48-9e1f8df1487d.png"
            alt="Oripa Site Logo"
            className="h-10 md:h-12 w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`relative text-sm font-medium tracking-wider transition-colors duration-200 whitespace-nowrap ${
                location.pathname === item.path
                  ? "text-[#c9a84c]"
                  : "text-[#e8e0d0]/70 hover:text-[#c9a84c]"
              }`}
            >
              {item.label}
              {location.pathname === item.path && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c9a84c] to-[#f0d080] rounded-full" />
              )}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to={adminNavItem.path}
              className={`relative text-sm font-medium tracking-wider transition-colors duration-200 whitespace-nowrap ${
                location.pathname === adminNavItem.path
                  ? "text-[#c9a84c]"
                  : "text-red-400/70 hover:text-red-400"
              }`}
            >
              {adminNavItem.label}
              {location.pathname === adminNavItem.path && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c9a84c] to-[#f0d080] rounded-full" />
              )}
            </Link>
          )}
        </nav>

        {/* Auth Buttons / User */}
        <div className="hidden md:flex items-center gap-3">
          {isLoggedIn ? (
            <>
              {/* Points Badge */}
              <Link
                to="/mypage"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer transition-all duration-200 hover:bg-[#c9a84c]/10"
                style={{ background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.25)" }}
              >
                <i className="ri-copper-coin-line text-sm text-[#c9a84c]" />
                <span className="text-sm font-black text-[#f0d080]">{points.toLocaleString()}</span>
                <span className="text-xs text-[#c9a84c]/70 font-bold">P</span>
              </Link>

              {/* User dropdown */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, #c9a84c, #f0d080)" }}
                  >
                    <i className="ri-user-line text-sm text-[#0a0a0f]" />
                  </div>
                  <span className="text-sm font-medium text-[#e8e0d0]">{user?.name}</span>
                  <i
                    className={`ri-arrow-down-s-line text-xs text-[#e8e0d0]/50 transition-transform ${
                      userMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {userMenuOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-44 rounded-xl overflow-hidden py-1"
                    style={{
                      background: "linear-gradient(135deg, #12101e, #1a1530)",
                      border: "1px solid rgba(201,168,76,0.2)",
                    }}
                  >
                    <Link
                      to="/mypage"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#e8e0d0]/70 hover:text-[#c9a84c] hover:bg-[#ffffff]/5 transition-colors cursor-pointer"
                    >
                      <i className="ri-user-line" />
                      マイページ
                    </Link>
                    <Link
                      to="/mypage"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm text-[#e8e0d0]/70 hover:text-[#c9a84c] hover:bg-[#ffffff]/5 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <i className="ri-copper-coin-line" />
                        ポイント
                      </span>
                      <span className="text-xs font-black text-[#c9a84c]">
                        {points.toLocaleString()}P
                      </span>
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-400/70 hover:text-red-400 hover:bg-[#ffffff]/5 transition-colors cursor-pointer"
                      >
                        <i className="ri-dashboard-line" />
                        運営管理ページ
                      </Link>
                    )}
                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }} className="my-1" />
                    <button
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400/70 hover:text-red-400 hover:bg-[#ffffff]/5 transition-colors cursor-pointer"
                    >
                      <i className="ri-logout-box-r-line" />
                      ログアウト
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="whitespace-nowrap text-sm font-medium text-[#e8e0d0]/70 hover:text-[#c9a84c] transition-colors cursor-pointer"
              >
                ログイン
              </Link>
              <Link
                to="/signup"
                className="whitespace-nowrap px-5 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-[#0a0a0f] hover:from-[#f0d080] hover:to-[#c9a84c] transition-all duration-300 cursor-pointer"
              >
                新規登録
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden w-10 h-10 flex items-center justify-center text-[#e8e0d0] cursor-pointer"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i className={`text-xl ${menuOpen ? "ri-close-line" : "ri-menu-line"}`} />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#0a0a0f]/98 border-b border-[#c9a84c]/20 px-4 pb-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              className={`block py-3 text-sm font-medium border-b border-[#ffffff]/5 last:border-0 ${
                location.pathname === item.path ? "text-[#c9a84c]" : "text-[#e8e0d0]/70"
              }`}
            >
              {item.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className={`block py-3 text-sm font-medium border-b border-[#ffffff]/5 ${
                location.pathname === "/admin" ? "text-red-400" : "text-red-400/70"
              }`}
            >
              運営管理
            </Link>
          )}
          {isLoggedIn ? (
            <div className="mt-3 pt-3 border-t border-[#ffffff]/5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, #c9a84c, #f0d080)" }}
                  >
                    <i className="ri-user-line text-xs text-[#0a0a0f]" />
                  </div>
                  <span className="text-sm font-medium text-[#e8e0d0]">{user?.name}</span>
                </div>
                {/* Mobile Points Badge */}
                <div
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full"
                  style={{ background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.25)" }}
                >
                  <i className="ri-copper-coin-line text-xs text-[#c9a84c]" />
                  <span className="text-xs font-black text-[#f0d080]">{points.toLocaleString()}P</span>
                </div>
              </div>
              <button
                onClick={() => {
                  logout();
                  setMenuOpen(false);
                }}
                className="w-full text-left py-2 text-sm text-red-400/70 cursor-pointer"
              >
                <i className="ri-logout-box-r-line mr-2" />
                ログアウト
              </button>
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block text-center py-2.5 rounded-full text-sm font-medium text-[#e8e0d0]/70 border border-[#ffffff]/10 cursor-pointer"
              >
                ログイン
              </Link>
              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="block text-center py-2.5 rounded-full text-sm font-bold bg-gradient-to-r from-[#c9a84c] to-[#f0d080] text-[#0a0a0f] cursor-pointer"
              >
                新規登録
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
