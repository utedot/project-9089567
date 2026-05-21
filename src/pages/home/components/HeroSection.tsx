import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import CardImage from "@/components/base/CardImage";

const floatingCards = [
  { name: "リザードンex", rarity: "UR" as const, type: "炎",       rotate: "-15deg", x: "-10%", y: "10%",  delay: "0s" },
  { name: "ミュウツーex",  rarity: "UR" as const, type: "エスパー", rotate: "8deg",   x: "5%",   y: "-5%",  delay: "0.5s" },
  { name: "ルギアex",     rarity: "SR" as const, type: "ノーマル", rotate: "-5deg",  x: "-5%",  y: "15%",  delay: "1s" },
];

export default function HeroSection() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-[#0a0a0f]">
      {/* Stars Background */}
      <div className="absolute inset-0">
        <div className="hero-stars" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 20% 50%, rgba(201,168,76,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(120,80,200,0.08) 0%, transparent 60%)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-6 pt-24 pb-16 flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
        {/* Text Content */}
        <div
          className={`flex-1 text-center lg:text-left transition-all duration-1000 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#c9a84c]/40 bg-[#c9a84c]/5 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#c9a84c] animate-pulse" />
            <span className="text-[#c9a84c] text-xs tracking-widest font-medium">新パック続々登場中</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black mb-6 leading-tight">
            <span
              className="block"
              style={{
                background: "linear-gradient(135deg, #c9a84c 0%, #f0d080 40%, #c9a84c 70%, #fff4cc 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              ORIPA
            </span>
            <span className="block text-[#e8e0d0] text-3xl sm:text-4xl lg:text-5xl font-bold mt-2">
              プレミアム
            </span>
            <span className="block text-[#e8e0d0]/60 text-lg sm:text-xl lg:text-2xl font-normal mt-2">
              カード開封体験
            </span>
          </h1>

          <p className="text-[#e8e0d0]/60 text-sm sm:text-base max-w-lg mx-auto lg:mx-0 mb-10 leading-relaxed">
            ポケモンカード専門のWebオリパ。SAR・URが当たる高封入率パックで、夢のカードを狙え。ラストワン賞・爆アド枠あり！
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Link
              to="/gacha"
              className="whitespace-nowrap inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] transition-all duration-300 text-sm sm:text-base cursor-pointer hero-btn-glow"
            >
              <i className="ri-flashlight-line" />
              今すぐガチャを引く
            </Link>
            <Link
              to="/#oripa-list"
              className="whitespace-nowrap inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-bold text-[#c9a84c] border border-[#c9a84c]/50 hover:bg-[#c9a84c]/10 transition-all duration-300 text-sm sm:text-base cursor-pointer"
            >
              <i className="ri-stack-line" />
              パック一覧を見る
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-8 mt-12 justify-center lg:justify-start">
            {[
              { value: "50+", label: "パック種類" },
              { value: "10万+", label: "累計ユーザー" },
              { value: "UR 5%", label: "封入率" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div
                  className="text-xl sm:text-2xl font-black"
                  style={{
                    background: "linear-gradient(to bottom, #f0d080, #c9a84c)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {stat.value}
                </div>
                <div className="text-[#e8e0d0]/40 text-xs mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Cards */}
        <div
          className={`relative flex-1 hidden lg:flex items-center justify-center transition-all duration-1000 delay-300 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
          }`}
          style={{ minHeight: "480px" }}
        >
          {floatingCards.map((card, i) => (
            <div
              key={i}
              className="absolute hero-float-card"
              style={{
                transform: `rotate(${card.rotate}) translate(${card.x}, ${card.y})`,
                animationDelay: card.delay,
                zIndex: i + 1,
              }}
            >
              <div className="w-32 h-44 rounded-xl overflow-hidden border border-[#c9a84c]/30 card-holographic">
                <CardImage
                  name={card.name}
                  rarity={card.rarity}
                  type={card.type}
                  className="w-full h-full"
                />
              </div>
            </div>
          ))}
          {/* Center glow */}
          <div
            className="absolute w-64 h-64 rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(201,168,76,0.15) 0%, transparent 70%)",
            }}
          />
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[#e8e0d0]/30">
        <span className="text-xs tracking-widest">SCROLL</span>
        <div className="w-px h-8 bg-gradient-to-b from-[#c9a84c]/50 to-transparent animate-pulse" />
      </div>
    </section>
  );
}
