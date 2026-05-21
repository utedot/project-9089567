import { useEffect, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setFadeOut(true);
            setTimeout(onComplete, 600);
          }, 200);
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 120);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0a0a0f] transition-opacity duration-600 ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Background stars */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.6 + 0.1,
              animation: `twinkle ${Math.random() * 3 + 2}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Logo */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="loading-logo-pulse">
          <img
            src="https://public.readdy.ai/ai/img_res/23de9f8e-3e37-4bb1-bd48-9e1f8df1487d.png"
            alt="Logo"
            className="h-20 w-auto object-contain mb-8"
          />
        </div>

        {/* Spinning gem icon */}
        <div className="w-16 h-16 flex items-center justify-center mb-6">
          <div className="loading-spin-gem text-5xl">
            <i className="ri-vip-diamond-line text-[#c9a84c]" />
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-64 h-1 bg-[#ffffff]/10 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-gradient-to-r from-[#c9a84c] to-[#f0d080] rounded-full transition-all duration-200"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>

        <p className="text-[#c9a84c]/70 text-sm tracking-widest font-light">
          LOADING... {Math.min(Math.round(progress), 100)}%
        </p>
      </div>
    </div>
  );
}
