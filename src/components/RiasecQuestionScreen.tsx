"use client";

import { useState } from "react";
import { RIASEC_ITEMS, RIASEC_RATING_OPTIONS } from "@/data/riasec";
import { RiasecAnswersMap, RiasecItem, RiasecRating } from "@/types/riasec";

interface RiasecQuestionScreenProps {
  item: RiasecItem;
  currentIndex: number;
  totalItems: number;
  answers: RiasecAnswersMap;
  onSelect: (rating: RiasecRating) => void;
  onBack: () => void;
  onJumpTo: (index: number) => void;
  onExitToHome: () => void;
  isFirst: boolean;
}

export function RiasecQuestionScreen({
  item,
  currentIndex,
  totalItems,
  answers,
  onSelect,
  onBack,
  onJumpTo,
  onExitToHome,
  isFirst,
}: RiasecQuestionScreenProps) {
  const [showReview, setShowReview] = useState(false);

  const selected = answers[item.id];
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round(((currentIndex + 1) / totalItems) * 100);
  const qNumPadded = String(currentIndex + 1).padStart(2, "0");

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip bg-[#FAF9FB] text-[#1A1C1D]">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div
          className="absolute -top-32 -right-24 w-[500px] h-[500px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, rgba(56, 189, 248, 0.03) 45%, transparent 70%)",
          }}
        />
        <div
          className="absolute top-1/3 -left-32 w-[460px] h-[460px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(129, 140, 248, 0.12) 0%, rgba(129, 140, 248, 0.02) 45%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-32 right-1/3 w-[420px] h-[420px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(45, 212, 191, 0.12) 0%, transparent 65%)",
          }}
        />
      </div>

      {/* Floating Pill Header + Teal Progress Bar */}
      <header className="relative z-10 w-full max-w-2xl mx-auto px-6 pt-6">
        <div className="bg-white/90 backdrop-blur-md border border-[#C3C7CD]/80 rounded-full shadow-sm px-6 py-2.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onExitToHome}
            className="text-sm font-medium text-[#1A1C1D] hover:text-[#05243B] cursor-pointer"
          >
            Personal Assessment
          </button>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowReview((prev) => !prev)}
              className="font-mono text-xs text-[#0F766E] hover:underline cursor-pointer"
            >
              {showReview ? "Hide review" : `Review (${answeredCount}/${totalItems})`}
            </button>
            <span className="font-mono text-xs text-[#43474D] tabular-nums">
              RIASEC · Question {qNumPadded} of {totalItems}
            </span>
          </div>
        </div>
        <div
          className="mt-2 mx-3 h-0.5 rounded-full bg-[#E3E2E4] overflow-hidden"
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalItems}
          aria-label={`Question ${currentIndex + 1} of ${totalItems}`}
        >
          <div
            className="h-full bg-[#0F766E] transition-all duration-200 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col justify-center w-full max-w-2xl mx-auto px-6 py-10">
        {showReview ? (
          <div className="rounded-[20px] border border-[#C3C7CD]/80 bg-white/95 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#1A1C1D]">
                Review &amp; Change Answers
              </h2>
              <button
                type="button"
                onClick={() => setShowReview(false)}
                className="text-sm font-medium text-[#05243B] hover:underline cursor-pointer"
              >
                Back to current
              </button>
            </div>
            <div className="divide-y divide-[#EFEDF0] max-h-[60vh] overflow-y-auto pr-1">
              {RIASEC_ITEMS.map((q, idx) => {
                const val = answers[q.id];
                const label = val === "yes" ? "Yes" : val === "no" ? "No" : "Unanswered";
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      onJumpTo(idx);
                      setShowReview(false);
                    }}
                    className={`w-full text-left py-3 px-2 rounded-lg flex items-start justify-between gap-4 hover:bg-[#F4F3F5] cursor-pointer ${
                      idx === currentIndex ? "bg-[#DAE3F1]/30" : ""
                    }`}
                  >
                    <span className="text-sm text-[#1A1C1D]">
                      <span className="font-mono text-xs text-[#73777D] mr-2">
                        {q.number}.
                      </span>
                      {q.statement}
                    </span>
                    <span className="text-xs shrink-0 rounded-md border border-[#C3C7CD] px-2 py-0.5 text-[#43474D] bg-white">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <p className="font-mono text-xs text-indigo-700">
                Holland Code Career Interest Test
              </p>
              <h1 className="font-semibold tracking-tight text-2xl sm:text-[28px] sm:leading-[36px] tracking-[-0.25px] text-[#1A1C1D]">
                Discover your RIASEC interest profile.
              </h1>
              <p className="text-sm text-[#43474D]">
                Read each sentence and choose Yes if it sounds like you, or No if it does not.
              </p>
            </div>

            <section
              key={item.id}
              className="rounded-[20px] border border-[#C3C7CD]/80 bg-white/95 shadow-sm p-6 sm:p-8 space-y-6 animate-fade-in"
            >
              <div className="space-y-2">
                <span className="font-mono text-xs text-[#565F6B] tabular-nums">
                  {qNumPadded} / {totalItems}
                </span>
                <h2 className="text-xl sm:text-[22px] font-medium text-[#1A1C1D] leading-snug">
                  {item.statement}
                </h2>
              </div>

              <div className="space-y-2.5" role="radiogroup" aria-label={item.statement}>
                {RIASEC_RATING_OPTIONS.map((option) => {
                  const isSelected = selected === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onSelect(option.value)}
                      className={`w-full text-left rounded-xl border px-5 py-3.5 transition-all duration-150 cursor-pointer flex items-center gap-3.5 ${
                        isSelected
                          ? "border-[#05243B] bg-[#DAE3F1]/35 text-[#1A1C1D]"
                          : "border-[#C3C7CD]/80 bg-white text-[#1A1C1D] hover:border-[#73777D]"
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "border-[#05243B] bg-[#05243B]"
                            : "border-[#73777D] bg-white"
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <div>
                        <span className="text-[15px] font-medium">{option.label}</span>
                        <span className="text-xs text-[#565F6B] ml-2">
                          — {option.helper}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#E3E2E4] flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={isFirst ? onExitToHome : onBack}
                  className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] transition-colors cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={onExitToHome}
                  className="text-sm font-medium text-[#565F6B] hover:text-[#1A1C1D] px-2 py-2 cursor-pointer"
                >
                  Save &amp; exit
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
