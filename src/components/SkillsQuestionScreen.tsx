"use client";

import { useState } from "react";
import {
  getPersonalizedOptions,
  getWritingSuggestions,
  MenteeContext,
} from "@/lib/adaptive";
import { SkillsAnswer, SkillsQuestion } from "@/types/skills";

interface SkillsQuestionScreenProps {
  moduleLabel?: string;
  sessionPrefix?: string;
  accentBarClass?: string;
  accentTextClass?: string;
  question: SkillsQuestion;
  currentIndex: number;
  totalQuestions: number;
  answer: SkillsAnswer | undefined;
  context?: MenteeContext;
  onChange: (answer: SkillsAnswer) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  onExitHome: () => void;
  isFirst: boolean;
  isLast: boolean;
}

function WritingHelpBox({
  questionId,
  context,
}: {
  questionId: string;
  context?: MenteeContext;
}) {
  const [open, setOpen] = useState(false);
  const [setIdx, setSetIdx] = useState(0);

  const promptSets = getWritingSuggestions(questionId, context);
  const currentPrompts = promptSets[setIdx % promptSets.length] ?? [];

  if (!open) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-xs font-medium text-[#05243B] hover:underline underline-offset-4 cursor-pointer"
        >
          Need help thinking?
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#C3C7CD]/80 bg-[#F4F3F5]/80 p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#43474D]">
          Ideas to help you think (write in your own words)
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-[#565F6B] hover:text-[#1A1C1D] cursor-pointer"
        >
          Dismiss
        </button>
      </div>

      <ul className="space-y-1.5 text-sm text-[#43474D]">
        {currentPrompts.map((tip, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-[#05243B] select-none" aria-hidden="true">
              •
            </span>
            <span>{tip}</span>
          </li>
        ))}
      </ul>

      {promptSets.length > 1 && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setSetIdx((prev) => (prev + 1) % promptSets.length)}
            className="text-xs font-medium text-[#05243B] hover:underline underline-offset-4 cursor-pointer"
          >
            Give me different ideas
          </button>
        </div>
      )}
    </div>
  );
}

export function SkillsQuestionScreen({
  moduleLabel = "Session 2 · What you can do",
  sessionPrefix = "Session 2",
  accentBarClass = "bg-sky-600",
  accentTextClass = "text-sky-700",
  question,
  currentIndex,
  totalQuestions,
  answer,
  context,
  onChange,
  onBack,
  onNext,
  onSkip,
  onExitHome,
  isFirst,
  isLast,
}: SkillsQuestionScreenProps) {
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const current: SkillsAnswer = answer ?? {};
  const selectedList = current.selected ?? [];
  const maxSelections = question.maxSelections;
  const orderedOptions = getPersonalizedOptions(question, context);

  const hasContent = (() => {
    if (current.notSure) return true;
    const hasOther = Boolean(current.otherText && current.otherText.trim().length > 0);
    if (question.kind === "multi") return selectedList.length > 0 || hasOther;
    if (question.kind === "single") return Boolean(current.choice) || hasOther;
    if (question.kind === "sentence") {
      const blanks = current.blanks ?? [];
      const needed = (question.sentenceParts?.length ?? 1) - 1;
      return (
        needed > 0 &&
        Array.from({ length: needed }).every((_, i) =>
          Boolean(blanks[i] && blanks[i].trim().length > 0)
        )
      );
    }
    if (question.kind === "level_matrix") {
      const items = question.items ?? [];
      return items.every((item) => Boolean(current.levels?.[item]));
    }
    if (question.kind === "this_or_that") {
      const pairs = question.pairs ?? [];
      return pairs.every((_, idx) => Boolean(current.pairs?.[idx]));
    }
    if (question.kind === "top3_keep1") {
      return (selectedList.length > 0 || hasOther) && Boolean(current.keepOne);
    }
    return false;
  })();

  const toggleMultiOption = (opt: string) => {
    const exists = selectedList.includes(opt);
    const nextSelected = exists
      ? selectedList.filter((item) => item !== opt)
      : !maxSelections || selectedList.length < maxSelections
        ? [...selectedList, opt]
        : selectedList;

    const nextKeepOne =
      question.kind === "top3_keep1" &&
      current.keepOne &&
      !nextSelected.includes(current.keepOne)
        ? undefined
        : current.keepOne;

    onChange({
      ...current,
      selected: nextSelected,
      keepOne: nextKeepOne,
      notSure: false,
      skipped: false,
    });
  };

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
          className="absolute bottom-0 -left-32 w-[460px] h-[460px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(129, 140, 248, 0.12) 0%, rgba(129, 140, 248, 0.02) 45%, transparent 70%)",
          }}
        />
      </div>

      {/* Floating Pill Header + Progress Bar */}
      <header className="relative z-10 w-full max-w-2xl mx-auto px-6 pt-6">
        <div className="bg-white/90 backdrop-blur-md border border-[#C3C7CD]/80 rounded-full shadow-sm px-6 py-2.5 flex items-center justify-center">
          <button
            type="button"
            onClick={onExitHome}
            className="text-sm font-medium text-[#1A1C1D] hover:text-[#05243B] cursor-pointer"
          >
            Personal Assessment
          </button>
        </div>
        <div
          className="mt-2 mx-3 h-0.5 rounded-full bg-[#E3E2E4] overflow-hidden"
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalQuestions}
        >
          <div
            className={`h-full ${accentBarClass} transition-all duration-200 ease-out`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col justify-center w-full max-w-2xl mx-auto px-6 py-10">
        <section key={question.id} className="w-full space-y-6 animate-fade-in">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className={`font-mono text-xs ${accentTextClass}`}>
                {moduleLabel}
              </span>
              <span className="font-mono text-xs text-[#565F6B] tabular-nums">
                {sessionPrefix} · {qNumPadded} / {totalQuestions}
              </span>
            </div>
            <h1 className="text-2xl sm:text-[28px] sm:leading-[36px] font-semibold tracking-tight text-[#1A1C1D]">
              {question.prompt}
            </h1>
            {(question.kind === "multi" || question.kind === "top3_keep1") && (
              <p className="text-sm text-[#565F6B]">
                {maxSelections
                  ? `Tap up to ${maxSelections} (${selectedList.length}/${maxSelections} picked).`
                  : "Tap all that apply."}
              </p>
            )}
          </div>

          {/* 1. MULTI / TOP3_KEEP1 */}
          {(question.kind === "multi" || question.kind === "top3_keep1") && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2.5">
                {orderedOptions.map((opt) => {
                  const isChecked = selectedList.includes(opt);
                  const isDisabled =
                    !isChecked &&
                    Boolean(maxSelections && selectedList.length >= maxSelections);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleMultiOption(opt)}
                      disabled={isDisabled}
                      aria-pressed={isChecked}
                      className={`rounded-xl border px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                        isChecked
                          ? "border-[#05243B] bg-[#05243B] text-white font-medium"
                          : isDisabled
                            ? "border-[#E3E2E4] bg-[#F4F3F5]/60 text-[#73777D] cursor-not-allowed"
                            : "border-[#C3C7CD]/80 bg-white text-[#1A1C1D] hover:border-[#73777D]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* Other box for choice questions */}
              <div>
                <label className="block text-xs font-medium text-[#43474D] mb-1.5">
                  Other (type here if your answer is different)
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={current.otherText ?? ""}
                  onChange={(e) =>
                    onChange({
                      ...current,
                      otherText: e.target.value,
                      notSure: false,
                      skipped: false,
                    })
                  }
                  placeholder="Type your own answer..."
                  className="w-full rounded-xl border border-[#C3C7CD] bg-white px-4 py-2.5 text-sm text-[#1A1C1D] placeholder:text-[#73777D] focus:border-[#05243B] focus:outline-none focus:ring-2 focus:ring-[#05243B]/15"
                />
              </div>

              {question.kind === "top3_keep1" &&
                (selectedList.length > 0 || Boolean(current.otherText?.trim())) && (
                <div className="rounded-xl border border-[#C3C7CD]/80 bg-white p-4 space-y-2.5">
                  <div className="text-sm font-medium text-[#1A1C1D]">
                    Now tap the <strong>one</strong> you would keep:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      ...selectedList,
                      ...(current.otherText?.trim() ? [current.otherText.trim()] : []),
                    ].map((opt) => {
                      const isKept = current.keepOne === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            onChange({
                              ...current,
                              keepOne: opt,
                              notSure: false,
                              skipped: false,
                            })
                          }
                          aria-pressed={isKept}
                          className={`rounded-xl border px-4 py-2 text-sm transition-colors cursor-pointer ${
                            isKept
                              ? "border-indigo-700 bg-indigo-700 text-white font-medium"
                              : "border-[#C3C7CD] bg-[#FAF9FB] text-[#1A1C1D] hover:border-[#73777D]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. SINGLE */}
          {question.kind === "single" && (
            <div className="space-y-2.5" role="radiogroup" aria-label={question.prompt}>
              {orderedOptions.map((opt) => {
                const isSelected = !current.notSure && current.choice === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() =>
                      onChange({
                        ...current,
                        choice: opt,
                        otherText: "",
                        notSure: false,
                        skipped: false,
                      })
                    }
                    className={`w-full text-left rounded-xl border px-4 py-3.5 text-sm sm:text-base transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                      isSelected
                        ? "border-[#05243B] bg-[#05243B]/5 text-[#1A1C1D] font-medium"
                        : "border-[#C3C7CD]/80 bg-white text-[#1A1C1D] hover:border-[#73777D]"
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "border-[#05243B] bg-[#05243B]"
                          : "border-[#C3C7CD]"
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      )}
                    </span>
                  </button>
                );
              })}

              {/* Other box for single choice */}
              <div className="pt-1">
                <label className="block text-xs font-medium text-[#43474D] mb-1.5">
                  Other (type here if your answer is different)
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={current.otherText ?? ""}
                  onChange={(e) =>
                    onChange({
                      ...current,
                      choice: e.target.value ? undefined : current.choice,
                      otherText: e.target.value,
                      notSure: false,
                      skipped: false,
                    })
                  }
                  placeholder="Type your own answer..."
                  className="w-full rounded-xl border border-[#C3C7CD] bg-white px-4 py-2.5 text-sm text-[#1A1C1D] placeholder:text-[#73777D] focus:border-[#05243B] focus:outline-none focus:ring-2 focus:ring-[#05243B]/15"
                />
              </div>
            </div>
          )}

          {/* 3. SENTENCE (One line, any language) */}
          {question.kind === "sentence" && question.sentenceParts && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#C3C7CD]/80 bg-white p-5 sm:p-6 text-base sm:text-lg leading-loose text-[#1A1C1D]">
                {question.sentenceParts.map((part, idx) => {
                  const blanks = current.blanks ?? [];
                  const hasBlankAfter = idx < question.sentenceParts!.length - 1;
                  return (
                    <span key={idx}>
                      <span>{part}</span>
                      {hasBlankAfter && (
                        <input
                          type="text"
                          dir="auto"
                          value={blanks[idx] ?? ""}
                          onChange={(e) => {
                            const nextBlanks = [...blanks];
                            nextBlanks[idx] = e.target.value;
                            onChange({
                              ...current,
                              blanks: nextBlanks,
                              notSure: false,
                              skipped: false,
                            });
                          }}
                          placeholder={question.placeholders?.[idx] ?? "..."}
                          className="inline-block min-w-[160px] sm:min-w-[210px] mx-1 px-2.5 py-0.5 rounded-lg border border-[#C3C7CD] bg-[#FAF9FB] text-sm sm:text-base text-[#1A1C1D] placeholder:text-[#73777D] focus:border-[#05243B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#05243B]/15"
                        />
                      )}
                    </span>
                  );
                })}
              </div>
              <p className="text-xs text-[#565F6B]">
                You can type in any language.
              </p>
              <WritingHelpBox questionId={question.id} context={context} />
            </div>
          )}

          {/* 4. LEVEL MATRIX */}
          {question.kind === "level_matrix" && (
            <div className="space-y-3">
              {(question.items ?? []).map((item) => {
                const picked = current.levels?.[item];
                return (
                  <div
                    key={item}
                    className="rounded-xl border border-[#C3C7CD]/80 bg-white p-4 space-y-2.5"
                  >
                    <div className="text-sm font-medium text-[#1A1C1D]">{item}</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(question.levels ?? []).map((lvl) => {
                        const isPicked = !current.notSure && picked === lvl;
                        return (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() =>
                              onChange({
                                ...current,
                                levels: { ...(current.levels ?? {}), [item]: lvl },
                                notSure: false,
                                skipped: false,
                              })
                            }
                            aria-pressed={isPicked}
                            className={`rounded-lg border px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                              isPicked
                                ? "border-[#05243B] bg-[#05243B] text-white font-medium"
                                : "border-[#E3E2E4] bg-[#FAF9FB] text-[#43474D] hover:border-[#73777D]"
                            }`}
                          >
                            {lvl}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 5. THIS OR THAT */}
          {question.kind === "this_or_that" && (
            <div className="space-y-3">
              {(question.pairs ?? []).map(([left, right], idx) => {
                const picked = current.pairs?.[idx];
                return (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-[#C3C7CD]/80 bg-white p-3"
                  >
                    {[left, right].map((opt) => {
                      const isPicked = !current.notSure && picked === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            onChange({
                              ...current,
                              pairs: { ...(current.pairs ?? {}), [idx]: opt },
                              notSure: false,
                              skipped: false,
                            })
                          }
                          aria-pressed={isPicked}
                          className={`rounded-lg border px-4 py-3 text-sm text-left transition-colors cursor-pointer ${
                            isPicked
                              ? "border-[#05243B] bg-[#05243B] text-white font-medium"
                              : "border-[#E3E2E4] bg-[#FAF9FB] text-[#1A1C1D] hover:border-[#73777D]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}

          {/* Universal "Not sure yet" option on every question */}
          <div>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...current,
                  notSure: !current.notSure,
                  skipped: false,
                })
              }
              aria-pressed={Boolean(current.notSure)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs sm:text-sm transition-colors cursor-pointer ${
                current.notSure
                  ? "border-[#05243B] bg-[#05243B]/10 text-[#05243B] font-medium"
                  : "border-[#C3C7CD]/80 bg-white text-[#565F6B] hover:border-[#73777D]"
              }`}
            >
              <span>{current.notSure ? "✓ Not sure yet" : "Not sure yet"}</span>
            </button>
          </div>

          <div className="pt-4 flex items-center justify-between gap-4 border-t border-[#E3E2E4]">
            <button
              type="button"
              onClick={isFirst ? onExitHome : onBack}
              className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] transition-colors cursor-pointer"
            >
              ← Back
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onSkip}
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-[#565F6B] hover:text-[#1A1C1D] hover:bg-[#EFEDF0] cursor-pointer"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={onNext}
                disabled={!hasContent}
                className={`rounded-lg px-6 py-2.5 text-sm font-medium transition-colors ${
                  hasContent
                    ? "bg-[#05243B] text-white hover:bg-[#1F3A52] cursor-pointer"
                    : "bg-[#E3E2E4] text-[#73777D] cursor-not-allowed"
                }`}
              >
                {isLast ? "Finish Module" : "Next"}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
