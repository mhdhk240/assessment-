"use client";

import Image from "next/image";

interface LandingHeroScreenProps {
  onStartQuiz: () => void;
}

export function LandingHeroScreen({ onStartQuiz }: LandingHeroScreenProps) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#ECEAE6] text-[#1A1C1D]">
      {/* Sunlit Arches Background (preloaded & optimized via Next Image) */}
      <Image
        src="/hero-arches.jpg"
        alt=""
        fill
        priority
        quality={75}
        sizes="100vw"
        className="object-cover object-center pointer-events-none select-none"
      />
      {/* Soft center readability veil */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(250, 249, 251, 0.72) 0%, rgba(250, 249, 251, 0.35) 55%, rgba(250, 249, 251, 0.1) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Minimal Top Bar */}
      <header className="relative z-10 w-full max-w-4xl mx-auto px-6 pt-6">
        <div className="bg-white/90 backdrop-blur-md border border-[#C3C7CD]/80 rounded-full shadow-sm px-6 py-2.5 flex items-center justify-center">
          <span className="text-sm font-medium text-[#1A1C1D] tracking-tight">
            Personal Assessment
          </span>
        </div>
      </header>

      {/* Centered Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="relative max-w-xl mx-auto flex flex-col items-center gap-6">
          {/* Subtle orbital ring behind content */}
          <svg
            viewBox="0 0 360 360"
            className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] opacity-35"
            aria-hidden="true"
          >
            <circle
              cx="180"
              cy="180"
              r="140"
              fill="none"
              stroke="#73777D"
              strokeWidth="0.75"
              strokeDasharray="3 5"
            />
            <circle
              cx="180"
              cy="180"
              r="105"
              fill="none"
              stroke="#73777D"
              strokeWidth="0.6"
            />
            <circle cx="155" cy="42" r="3.5" fill="#05243B" />
            <circle cx="96" cy="272" r="3" fill="#05243B" />
            <circle cx="305" cy="208" r="2.5" fill="#565F6B" />
          </svg>

          {/* Compass / Star Emblem */}
          <div className="relative z-10 w-10 h-10 rounded-full border border-[#C3C7CD] bg-white/95 shadow-xs flex items-center justify-center text-[#05243B]">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <polygon points="12 3 14.5 9.5 21 12 14.5 14.5 12 21 9.5 14.5 3 12 9.5 9.5 12 3" />
            </svg>
          </div>

          <h1 className="relative z-10 text-3xl sm:text-[40px] sm:leading-[48px] font-semibold tracking-tight text-[#1A1C1D] text-balance">
            Discover what actually energizes you—and where it can take you.
          </h1>

          <div className="relative z-10 w-12 h-px bg-[#C3C7CD]" aria-hidden="true" />

          <button
            type="button"
            onClick={onStartQuiz}
            className="relative z-10 inline-flex items-center gap-2 rounded-full bg-[#05243B] px-7 py-3 text-sm font-medium text-white shadow-sm hover:bg-[#1F3A52] transition-colors cursor-pointer"
          >
            <span>Start the quiz</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </main>
    </div>
  );
}
