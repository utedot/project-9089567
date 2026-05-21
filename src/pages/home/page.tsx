import { useState, useEffect } from "react";
import Header from "@/components/feature/Header";
import Footer from "@/components/feature/Footer";
import HeroSection from "./components/HeroSection";
import OripaCarousel from "./components/OripaCarousel";
import LoadingScreen from "@/components/base/LoadingScreen";
import { rarityConfig } from "@/mocks/cardData";

const rarityShowcase = [
  { rarity: "UR", desc: "SAR・特別ARクラス。虹色ホログラム＋発光パーティクル演出", color: rarityConfig.UR.color, icon: "ri-vip-crown-line", glow: rarityConfig.UR.glowColor },
  { rarity: "SR", desc: "ARクラス。強めの光エフェクト＋拡大演出", color: rarityConfig.SR.color, icon: "ri-star-line", glow: rarityConfig.SR.glowColor },
  { rarity: "R", desc: "キラ・ホロクラス。光エフェクト付きフリップ", color: rarityConfig.R.color, icon: "ri-medal-line", glow: rarityConfig.R.glowColor },
  { rarity: "N", desc: "コモンクラス。シンプルなカードめくりのみ", color: rarityConfig.N.color, icon: "ri-bank-card-line", glow: rarityConfig.N.glowColor },
];

export default function Home() {
  const [loading, setLoading] = useState(true);

  return (
    <>
      {loading && <LoadingScreen onComplete={() => setLoading(false)} />}
      {!loading && (
        <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0]">
          <Header />
          <HeroSection />
          <OripaCarousel />

          {/* Rarity Guide Section */}
          <section className="py-20 bg-[#0d0b18]">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
              <div className="text-center mb-12">
                <p className="text-[#c9a84c] text-xs tracking-widest mb-2">RARITY GUIDE</p>
                <h2 className="text-3xl sm:text-4xl font-black text-[#e8e0d0]">レアリティ演出</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {rarityShowcase.map((item) => (
                  <div
                    key={item.rarity}
                    className="rounded-2xl p-6 text-center transition-all duration-300 hover:-translate-y-1 cursor-default"
                    style={{
                      background: "linear-gradient(135deg, #12101e, #1a1530)",
                      border: `1px solid ${item.color}33`,
                    }}
                  >
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl"
                      style={{ background: `${item.color}15`, color: item.color, boxShadow: `0 0 20px ${item.glow}` }}
                    >
                      <i className={item.icon} />
                    </div>
                    <div className="text-xl font-black mb-1" style={{ color: item.color }}>{item.rarity}</div>
                    <p className="text-[#e8e0d0]/40 text-xs leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* How To Play */}
          <section className="py-20 bg-[#0a0a0f]">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
              <div className="text-center mb-12">
                <p className="text-[#c9a84c] text-xs tracking-widest mb-2">HOW TO PLAY</p>
                <h2 className="text-3xl sm:text-4xl font-black text-[#e8e0d0]">遊び方</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
                {[
                  { step: "01", icon: "ri-stack-line", title: "パックを選ぶ", desc: "気になるオリパパックを選択。封入率やテーマを確認しよう。" },
                  { step: "02", icon: "ri-gift-line", title: "ガチャを引く", desc: "「ガチャを引く」ボタンを押して5枚のカードを入手しよう。" },
                  { step: "03", icon: "ri-hand-coin-line", title: "カードをめくる", desc: "1枚ずつタップしてカードをめくり、レアリティを確認しよう！" },
                ].map((item) => (
                  <div key={item.step} className="relative text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl text-[#c9a84c]" style={{ background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.2)" }}>
                      <i className={item.icon} />
                    </div>
                    <div className="text-[#c9a84c]/30 text-xs font-black tracking-widest mb-2">STEP {item.step}</div>
                    <h3 className="text-lg font-bold text-[#e8e0d0] mb-2">{item.title}</h3>
                    <p className="text-[#e8e0d0]/40 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Banner */}
          <section className="py-16 mx-4 md:mx-8 mb-0 rounded-3xl overflow-hidden relative" style={{ background: "linear-gradient(135deg, #1a1530 0%, #12101e 50%, #0d0b18 100%)", border: "1px solid rgba(201,168,76,0.2)" }}>
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(201,168,76,0.1) 0%, transparent 60%)" }} />
            <div className="relative z-10 text-center px-4">
              <h2 className="text-3xl sm:text-4xl font-black text-[#e8e0d0] mb-4">
                今すぐ
                <span style={{ background: "linear-gradient(to right, #c9a84c, #f0d080)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                  ドキドキ体験
                </span>
                を始めよう
              </h2>
          <p className="text-[#e8e0d0]/50 mb-8 text-sm sm:text-base max-w-xl mx-auto">毎日更新される限定パックで、SAR・URのポケモンカードを狙おう。ラストワン賞・爆アド枠で夢の1枚をゲット！</p>
              <a
                href="/gacha"
                className="whitespace-nowrap inline-flex items-center gap-2 px-10 py-4 rounded-full font-black text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] transition-all duration-300 text-base cursor-pointer oripa-btn-3d"
              >
                <i className="ri-flashlight-line" />
                ガチャを引く
              </a>
            </div>
          </section>

          <Footer />
        </div>
      )}
    </>
  );
}
