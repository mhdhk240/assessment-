"use client";

import { AnswerValue, AssessmentQuestion } from "@/types/assessment";

interface QuestionScreenProps {
  question: AssessmentQuestion;
  currentIndex: number;
  totalQuestions: number;
  answer: AnswerValue | undefined;
  onSelect: (value: AnswerValue) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  onExitHome: () => void;
  isLast: boolean;
}

export function QuestionScreen({
  question,
  currentIndex,
  totalQuestions,
  answer,
  onSelect,
  onBack,
  onNext,
  onSkip,
  onExitHome,
  isLast,
}: QuestionScreenProps) {
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const isSkipped = answer === "SKIPPED";
  const selectedValues: string[] = Array.isArray(answer)
    ? answer
    : answer && answer !== "SKIPPED"
      ? [answer]
      : [];

  const hasSelection = selectedValues.length > 0;
  const maxSelections = question.maxSelections ?? question.options.length;
  const qNumPadded = String(currentIndex + 1).padStart(2, "0");

  const handleOptionClick = (value: string) => {
    if (question.type === "single") {
      onSelect(value);
      return;
    }
    const exists = selectedValues.includes(value);
    if (exists) {
      onSelect(selectedValues.filter((v) => v !== value));
    } else if (selectedValues.length < maxSelections) {
      onSelect([...selectedValues, value]);
    }
  };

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
          className="absolute bottom-0 -left-32 w-[460px] h-[460px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(129, 140, 248, 0.12) 0%, rgba(129, 140, 248, 0.02) 45%, transparent 70%)",
          }}
        />
      </div>

      {/* Floating Pill Header + Progress Bar */}
      <header className="relative z-10 w-full max-w-2xl mx-auto px-6 pt-6">
        <div className="bg-white/90 backdrop-blur-md border border-[#C3C7CD]/80 rounded-full shadow-sm px-6 py-2.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onExitHome}
            className="text-sm font-medium text-[#1A1C1D] hover:text-[#05243B] cursor-pointer"
          >
            Personal Assessment
          </button>
          <span className="font-mono text-xs text-[#43474D] tabular-nums">
            Question {qNumPadded} of {totalQuestions}
          </span>
        </div>
        <div
          className="mt-2 mx-3 h-0.5 rounded-full bg-[#E3E2E4] overflow-hidden"
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalQuestions}
          aria-label={`Question ${currentIndex + 1} of ${totalQuestions}`}
        >
          <div
            className="h-full bg-[#05243B] transition-all duration-200 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Question Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-center w-full max-w-2xl mx-auto px-6 py-10">
        <section key={question.id} className="space-y-6 animate-fade-in">
          <div className="space-y-2">
            <span className="font-mono text-xs text-indigo-700">
              {question.domainLabel}
            </span>
            <h1 className="font-semibold tracking-tight text-2xl sm:text-[28px] sm:leading-[36px] tracking-[-0.25px] text-[#1A1C1D]">
              {question.prompt}
            </h1>
            {question.type === "multi" && question.maxSelections && (
              <p className="text-sm text-[#565F6B]">
                Select up to {question.maxSelections} option
                {question.maxSelections === 1 ? "" : "s"} ({selectedValues.length}/
                {question.maxSelections} selected).
              </p>
            )}
          </div>

          <div
            className="space-y-2.5"
            role={question.type === "single" ? "radiogroup" : "group"}
            aria-label={question.prompt}
          >
            {question.options.map((option) => {
              const isSelected = selectedValues.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  role={question.type === "single" ? "radio" : "checkbox"}
                  aria-checked={isSelected}
                  onClick={() => handleOptionClick(option.value)}
                  className={`w-full text-left rounded-xl border px-5 py-3.5 transition-all duration-150 cursor-pointer flex items-center gap-3.5 ${
                    isSelected
                      ? "border-[#05243B] bg-[#DAE3F1]/35 text-[#1A1C1D] shadow-xs"
                      : "border-[#C3C7CD]/80 bg-white/95 text-[#1A1C1D] hover:border-[#73777D]"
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
                  <div className="text-[15px] leading-snug font-normal">
                    {option.label}
                  </div>
                </button>
              );
            })}
          </div>

          {isSkipped && !hasSelection && (
            <p className="text-xs text-[#565F6B]">
              You previously skipped this question. You can choose an answer or continue.
            </p>
          )}

          {/* Controls */}
          <div className="pt-4 border-t border-[#E3E2E4] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={currentIndex === 0 ? onExitHome : onBack}
                className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] transition-colors cursor-pointer"
              >
                ← Back
              </button>
              {question.allowSkip && (
                <button
                  type="button"
                  onClick={onSkip}
                  className="text-sm font-medium text-[#565F6B] hover:text-[#1A1C1D] px-2 py-2 cursor-pointer"
                >
                  Skip question
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onNext}
              disabled={!hasSelection}
              className={`rounded-lg px-6 py-2 text-sm font-medium transition-colors ${
                hasSelection
                  ? "bg-[#05243B] text-white hover:bg-[#1F3A52] cursor-pointer"
                  : "bg-[#E3E2E4] text-[#73777D] cursor-not-allowed"
              }`}
            >
              {isLast ? "View Report" : "Next"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
