import { Link } from "react-router-dom";
import type { OripaItem } from "@/mocks/oripaData";
import { PackImage } from "@/components/base/CardImage";

interface OripaCardProps {
  oripa: OripaItem;
  active?: boolean;
}

export default function OripaCard({ oripa, active }: OripaCardProps) {
  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden transition-all duration-500 ${
        active ? "scale-100 opacity-100" : "scale-95 opacity-60"
      }`}
      style={{
        background: "linear-gradient(135deg, #12101e 0%, #1a1530 100%)",
        border: active ? "1px solid rgba(201,168,76,0.5)" : "1px solid rgba(255,255,255,0.05)",
      }}
    >
      {/* Tag Badge */}
      {oripa.tag && (
        <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080]">
          {oripa.tag}
        </div>
      )}

      {/* Thumbnail */}
      <div className="relative w-full h-48 sm:h-56 lg:h-64 overflow-hidden">
        <PackImage
          name={oripa.name}
          tag={oripa.tag}
          className="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#12101e] via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="p-5 sm:p-6">
        <h3 className="text-lg sm:text-xl font-bold text-[#e8e0d0] mb-2">{oripa.name}</h3>
        <p className="text-[#e8e0d0]/50 text-sm mb-4 line-clamp-2 leading-relaxed">{oripa.description}</p>

        {/* Rates */}
        <div className="flex items-center gap-4 mb-5">
          <div className="flex items-center gap-1.5">
            <span
              className="text-xs font-bold px-2 py-0.5 rounded"
              style={{ background: "rgba(255,107,53,0.2)", color: "#ff6b35" }}
            >
              UR
            </span>
            <span className="text-xs text-[#e8e0d0]/50">{oripa.urRate}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="text-xs font-bold px-2 py-0.5 rounded"
              style={{ background: "rgba(240,208,96,0.2)", color: "#f0d060" }}
            >
              SR
            </span>
            <span className="text-xs text-[#e8e0d0]/50">{oripa.srRate}</span>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <i className="ri-stack-line text-[#c9a84c] text-sm" />
            <span className="text-xs text-[#e8e0d0]/50">{oripa.cardCount}枚</span>
          </div>
        </div>

        {/* Price + Button */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-[#e8e0d0]/40">1回</span>
            <div className="text-2xl font-black" style={{ color: "#c9a84c" }}>
              ¥{oripa.price.toLocaleString()}
            </div>
          </div>
          <Link
            to={`/gacha?pack=${oripa.id}`}
            className="whitespace-nowrap inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold text-[#0a0a0f] bg-gradient-to-r from-[#c9a84c] to-[#f0d080] hover:from-[#f0d080] hover:to-[#c9a84c] transition-all duration-300 cursor-pointer oripa-btn-3d"
          >
            <i className="ri-flashlight-line" />
            ガチャを回す
          </Link>
        </div>
      </div>
    </div>
  );
}
