import { useState, useEffect, useRef, useCallback } from "react";
import { oripaList } from "@/mocks/oripaData";
import OripaCard from "./OripaCard";

export default function OripaCarousel() {
  const [current, setCurrent] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const touchStartX = useRef<number>(0);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = oripaList.length;

  const goNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  const startAutoPlay = useCallback(() => {
    autoPlayRef.current = setInterval(goNext, 5000);
  }, [goNext]);

  const stopAutoPlay = useCallback(() => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
    }
  }, []);

  useEffect(() => {
    startAutoPlay();
    return () => stopAutoPlay();
  }, [startAutoPlay, stopAutoPlay]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    stopAutoPlay();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goNext();
      else goPrev();
    }
    startAutoPlay();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    touchStartX.current = e.clientX;
    setIsDragging(true);
    stopAutoPlay();
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = touchStartX.current - e.clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goNext();
      else goPrev();
    }
    setIsDragging(false);
    startAutoPlay();
  };

  const getVisibleIndexes = () => {
    const indexes = [];
    for (let i = -2; i <= 2; i++) {
      indexes.push((current + i + total) % total);
    }
    return indexes;
  };

  const visibleIndexes = getVisibleIndexes();

  return (
    <section id="oripa-list" className="py-20 bg-[#0a0a0f] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Section Header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-[#c9a84c] text-xs tracking-widest font-medium mb-2">FEATURED PACKS</p>
            <h2 className="text-3xl sm:text-4xl font-black text-[#e8e0d0]">
              おすすめ
              <span
                style={{
                  background: "linear-gradient(135deg, #c9a84c, #f0d080)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                オリパ
              </span>
            </h2>
          </div>
        </div>

        {/* Carousel Container */}
        <div
          className="relative select-none"
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            if (isDragging) {
              setIsDragging(false);
              startAutoPlay();
            }
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Cards Track - Desktop */}
          <div className="hidden md:block">
            <div className="relative flex items-center justify-center gap-4 py-4" style={{ minHeight: "520px" }}>
              {visibleIndexes.map((oripaIndex, position) => {
                const offset = position - 2;
                const isCenter = offset === 0;
                const isAdjacent = Math.abs(offset) === 1;
                const isFar = Math.abs(offset) === 2;

                let xTranslate = `${offset * 320}px`;
                let scale = isCenter ? 1 : isAdjacent ? 0.88 : 0.78;
                let opacity = isCenter ? 1 : isAdjacent ? 0.7 : 0.4;
                let zIndex = isCenter ? 5 : isAdjacent ? 4 : 3;

                return (
                  <div
                    key={`${oripaIndex}-${position}`}
                    className="absolute transition-all duration-500 ease-in-out"
                    style={{
                      transform: `translateX(${xTranslate}) scale(${scale})`,
                      opacity,
                      zIndex,
                      width: "320px",
                    }}
                    onClick={() => {
                      if (!isCenter) {
                        setCurrent(oripaIndex);
                      }
                    }}
                  >
                    <OripaCard oripa={oripaList[oripaIndex]} active={isCenter} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile: single card */}
          <div className="md:hidden">
            <OripaCard oripa={oripaList[current]} active={true} />
          </div>

          {/* Arrow Buttons */}
          <button
            className="absolute left-0 md:-left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full border border-[#c9a84c]/30 bg-[#0a0a0f]/80 text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-all duration-300 cursor-pointer"
            onClick={() => { stopAutoPlay(); goPrev(); setTimeout(startAutoPlay, 3000); }}
          >
            <i className="ri-arrow-left-s-line text-xl" />
          </button>
          <button
            className="absolute right-0 md:-right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full border border-[#c9a84c]/30 bg-[#0a0a0f]/80 text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-all duration-300 cursor-pointer"
            onClick={() => { stopAutoPlay(); goNext(); setTimeout(startAutoPlay, 3000); }}
          >
            <i className="ri-arrow-right-s-line text-xl" />
          </button>
        </div>

        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mt-8">
          {oripaList.map((_, i) => (
            <button
              key={i}
              onClick={() => { stopAutoPlay(); setCurrent(i); setTimeout(startAutoPlay, 3000); }}
              className={`transition-all duration-300 rounded-full cursor-pointer ${
                i === current ? "w-6 h-2 bg-[#c9a84c]" : "w-2 h-2 bg-[#c9a84c]/30 hover:bg-[#c9a84c]/60"
              }`}
            />
          ))}
        </div>

        {/* Auto progress bar */}
        <div className="mt-4 max-w-xs mx-auto h-px bg-[#ffffff]/5 rounded-full overflow-hidden">
          <div
            key={current}
            className="h-full bg-gradient-to-r from-[#c9a84c] to-[#f0d080] rounded-full"
            style={{ animation: "carousel-progress 5s linear" }}
          />
        </div>
      </div>
    </section>
  );
}
