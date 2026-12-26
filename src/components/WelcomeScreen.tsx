"use client";

import { useState } from "react";

export type ModuleId =
  | "riasec"
  | "skills"
  | "values"
  | "learning"
  | "goals";

interface WelcomeScreenProps {
  menteeName: string;
  onSaveMenteeName: (name: string) => void;
  completedModules: Record<ModuleId, boolean>;
  onOpenModule: (moduleId: ModuleId) => void;
  onOpenReport: () => void;
  hasAnyReport: boolean;
}

const MODULE_CARDS: {
  id: ModuleId;
  num: string;
  title: string;
  subtitle: string;
  theme: {
    borderOn: string;
    badgeOn: string;
    textOn: string;
    linkOn: string;
  };
}[] = [
  {
    id: "riasec",
    num: "01",
    title: "RIASEC",
    subtitle: "42 Yes/No questions",
    theme: {
      borderOn: "bg-teal-50 border-2 border-teal-500",
      badgeOn: "bg-teal-700 text-white",
      textOn: "text-teal-800",
      linkOn: "text-teal-600",
    },
  },
  {
    id: "skills",
    num: "02",
    title: "Skills & evidence",
    subtitle: "11 tap & 1-line prompts",
    theme: {
      borderOn: "bg-sky-50 border-2 border-sky-500",
      badgeOn: "bg-sky-700 text-white",
      textOn: "text-sky-800",
      linkOn: "text-sky-600",
    },
  },
  {
    id: "values",
    num: "03",
    title: "Values assessment",
    subtitle: "6 tap & 1-line prompts",
    theme: {
      borderOn: "bg-indigo-50 border-2 border-indigo-500",
      badgeOn: "bg-indigo-700 text-white",
      textOn: "text-indigo-700",
      linkOn: "text-indigo-600",
    },
  },
  {
    id: "learning",
    num: "04",
    title: "Learning preferences",
    subtitle: "8 tap & 1-line prompts",
    theme: {
      borderOn: "bg-amber-50 border-2 border-amber-500",
      badgeOn: "bg-amber-800 text-white",
      textOn: "text-amber-800",
      linkOn: "text-amber-600",
    },
  },
  {
    id: "goals",
    num: "05",
    title: "Dreams & goals",
    subtitle: "8 tap & 1-line prompts",
    theme: {
      borderOn: "bg-rose-50 border-2 border-rose-500",
      badgeOn: "bg-rose-700 text-white",
      textOn: "text-rose-700",
      linkOn: "text-rose-600",
    },
  },
];

function HorizontalChain({ active, colorClass }: { active: boolean; colorClass: string }) {
  return (
    <div
      className={`hidden md:flex items-center justify-center absolute -right-8 top-1/2 -translate-y-1/2 w-8 z-10 transition-colors duration-150 ${
        active ? colorClass : "text-[#C3C7CD]"
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 16" className="w-8 h-4" fill="none">
        <line x1="0" y1="8" x2="6" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <rect x="6" y="4" width="12" height="8" rx="4" stroke="currentColor" strokeWidth="2" />
        <rect x="18" y="4" width="12" height="8" rx="4" stroke="currentColor" strokeWidth="2" />
        <line x1="30" y1="8" x2="36" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function VerticalChain({ active, colorClass }: { active: boolean; colorClass: string }) {
  return (
    <div
      className={`hidden md:flex items-center justify-center absolute left-1/2 -translate-x-1/2 -bottom-6 h-6 z-10 transition-colors duration-150 ${
        active ? colorClass : "text-[#C3C7CD]"
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 16 28" className="w-4 h-6" fill="none">
        <line x1="8" y1="0" x2="8" y2="5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <rect x="4" y="5" width="8" height="9" rx="4" stroke="currentColor" strokeWidth="2" />
        <rect x="4" y="14" width="8" height="9" rx="4" stroke="currentColor" strokeWidth="2" />
        <line x1="8" y1="23" x2="8" y2="28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function WelcomeScreen({
  menteeName,
  onSaveMenteeName,
  completedModules,
  onOpenModule,
  onOpenReport,
  hasAnyReport,
}: WelcomeScreenProps) {
  const [nameInput, setNameInput] = useState(menteeName);
  const [editingName, setEditingName] = useState(false);
  const [nameWarning, setNameWarning] = useState(false);

  const hasName = menteeName.trim().length > 0;
  const doneCount = MODULE_CARDS.filter((m) => completedModules[m.id]).length;
  const allDone = doneCount === MODULE_CARDS.length;

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onSaveMenteeName(nameInput.trim());
    setEditingName(false);
    setNameWarning(false);
  };

  const handleCardClick = (id: ModuleId) => {
    if (!hasName) {
      setNameWarning(true);
      return;
    }
    onOpenModule(id);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col relative overflow-x-clip bg-[#FAF9FB] text-[#1A1C1D]">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div
          className="absolute -top-32 -right-24 w-[540px] h-[540px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, rgba(56, 189, 248, 0.04) 45%, transparent 70%)",
          }}
        />
        <div
          className="absolute top-1/3 -left-32 w-[480px] h-[480px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(129, 140, 248, 0.14) 0%, rgba(129, 140, 248, 0.03) 45%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-32 right-1/4 w-[420px] h-[420px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(45, 212, 191, 0.11) 0%, transparent 65%)",
          }}
        />
      </div>

      {/* Floating Top Navigation Bar */}
      <header className="sticky top-4 z-20 w-full max-w-4xl mx-auto px-6 pt-4">
        <nav
          aria-label="Primary navigation"
          className="bg-white/90 backdrop-blur-md border border-[#C3C7CD]/80 rounded-full shadow-sm px-6 py-2.5 flex items-center justify-start"
        >
          <a
            href="#top"
            className="text-sm font-medium text-[#1A1C1D] tracking-tight shrink-0"
          >
            Personal Assessment
          </a>
        </nav>
      </header>

      {/* Focused Welcome Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-center w-full max-w-4xl mx-auto px-6 py-12 gap-12">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8">
          {/* Left Copy */}
          <div className="md:col-span-7 flex flex-col items-start gap-8">
            <div className="flex flex-col gap-4 max-w-prose">
              <h1 className="font-semibold tracking-tight text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] tracking-[-0.5px] text-[#1A1C1D]">
                Understand where you stand.
              </h1>
              <p className="text-base leading-[26px] text-[#43474D]">
                A simple assessment of your current situation, interests, and areas
                for development.
              </p>
            </div>

            {/* Mentee Name Entry */}
            {!hasName || editingName ? (
              <form
                onSubmit={handleNameSubmit}
                className="w-full max-w-md rounded-2xl border border-[#C3C7CD]/80 bg-white/95 p-4 shadow-xs space-y-2.5"
              >
                <label
                  htmlFor="mentee-name-input"
                  className="block text-xs font-medium text-[#43474D]"
                >
                  Enter your name to begin
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="mentee-name-input"
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      setNameWarning(false);
                    }}
                    placeholder="Type your name..."
                    className="flex-1 rounded-xl border border-[#C3C7CD] bg-[#FAF9FB] px-3.5 py-2 text-sm text-[#1A1C1D] placeholder:text-[#73777D] focus:border-[#05243B] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!nameInput.trim()}
                    className="rounded-xl bg-[#05243B] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#1F3A52] disabled:opacity-50 cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
                {nameWarning && (
                  <p className="text-xs text-rose-700">
                    Please enter your name first before starting a module.
                  </p>
                )}
              </form>
            ) : (
              <div className="flex flex-wrap items-center gap-3 text-sm text-[#43474D]">
                <span>
                  Welcome, <strong className="text-[#1A1C1D]">{menteeName}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(menteeName);
                    setEditingName(true);
                  }}
                  className="text-xs text-[#05243B] underline underline-offset-4 cursor-pointer"
                >
                  Change name
                </button>
              </div>
            )}

            <p className="text-sm font-medium text-[#43474D]">
              Click any card below to start the quiz · A short personal report
            </p>
          </div>

          {/* Right Animated Owl Companion */}
          <div className="md:col-span-5">
            <div className="bg-white/95 border border-[#C3C7CD]/80 rounded-[20px] shadow-sm p-8 flex flex-col items-center justify-center gap-4">
              <svg
                viewBox="0 0 220 210"
                className="w-48 h-48"
                role="img"
                aria-label="Animated minimal owl illustration"
              >
                <line
                  x1="36"
                  y1="184"
                  x2="184"
                  y2="184"
                  stroke="#DFE3E9"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <g
                  className="owl-float"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                >
                  <path
                    d="M92 174 L92 184 M86 184 L98 184"
                    stroke="#C09B6C"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M128 174 L128 184 M122 184 L134 184"
                    stroke="#C09B6C"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path d="M74 62 L64 40 L88 52 Z" fill="#05243B" />
                  <path d="M146 62 L156 40 L132 52 Z" fill="#05243B" />
                  <rect x="64" y="48" width="92" height="128" rx="46" fill="#1F3A52" />
                  <path
                    d="M78 106 C78 88, 142 88, 142 106 L142 142 C142 162, 78 162, 78 142 Z"
                    fill="#FAF9FB"
                  />
                  <path
                    d="M98 122 Q103 127 108 122 M112 122 Q117 127 122 122 M105 135 Q110 140 115 135"
                    fill="none"
                    stroke="#C3C7CD"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    className="owl-wing"
                    style={{ transformBox: "fill-box", transformOrigin: "top center" }}
                    d="M64 96 C50 104, 50 146, 66 154 C70 138, 70 112, 64 96 Z"
                    fill="#05243B"
                  />
                  <path
                    className="owl-wing"
                    style={{ transformBox: "fill-box", transformOrigin: "top center" }}
                    d="M156 96 C170 104, 170 146, 154 154 C150 138, 150 112, 156 96 Z"
                    fill="#05243B"
                  />
                  <circle cx="91" cy="84" r="19" fill="#DAE3F1" />
                  <circle cx="129" cy="84" r="19" fill="#DAE3F1" />
                  <g
                    className="owl-eye"
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  >
                    <circle cx="91" cy="84" r="11" fill="#FFFFFF" />
                    <circle cx="92" cy="84" r="5.5" fill="#05243B" />
                    <circle cx="94" cy="81.5" r="2" fill="#FFFFFF" />
                  </g>
                  <g
                    className="owl-eye"
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  >
                    <circle cx="129" cy="84" r="11" fill="#FFFFFF" />
                    <circle cx="130" cy="84" r="5.5" fill="#05243B" />
                    <circle cx="132" cy="81.5" r="2" fill="#FFFFFF" />
                  </g>
                  <polygon points="104,92 116,92 110,104" fill="#C09B6C" />
                </g>
              </svg>
              <p className="text-xs font-medium text-[#43474D] text-center">
                Take a quiet five minutes to reflect.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Assessment Path */}
        <section
          id="overview"
          aria-labelledby="path-heading"
          className="flex flex-col gap-6 pt-8 border-t border-[#C3C7CD]/60"
        >
          <div className="flex flex-col gap-1 max-w-prose">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-indigo-700 tabular-nums">
                Assessment Path
              </span>
              <span className="text-[#C3C7CD]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs text-teal-800 tabular-nums">
                {doneCount} of 5 completed
              </span>
            </div>
            <h2
              id="path-heading"
              className="font-semibold tracking-tight text-[22px] leading-[30px] text-[#1A1C1D]"
            >
              Complete each step to unlock your report.
            </h2>
            <p className="text-[15px] leading-[24px] text-[#43474D]">
              Click any module card to start or review it. Connected links light up as
              you progress—finish all five to unlock your result.
            </p>
          </div>

          <div
            id="assessment-chain"
            className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6 items-stretch"
          >
            {MODULE_CARDS.map((card, i) => {
              const isDone = completedModules[card.id];
              const nextDone =
                i < 4 ? isDone && completedModules[MODULE_CARDS[i + 1].id] : allDone;

              return (
                <div key={card.id} className="relative flex flex-col">
                  <button
                    type="button"
                    onClick={() => handleCardClick(card.id)}
                    aria-pressed={isDone}
                    className={`group text-center h-full min-h-[128px] rounded-[20px] shadow-sm p-6 flex flex-col gap-2 transition-all duration-150 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#05243B] cursor-pointer ${
                      isDone
                        ? card.theme.borderOn
                        : "bg-white/95 border border-[#C3C7CD]/80 hover:border-[#73777D]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-xs tabular-nums ${
                          isDone
                            ? card.theme.badgeOn
                            : "bg-[#EFEDF0] text-[#43474D]"
                        }`}
                      >
                        {card.num}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-xs tabular-nums ${
                          isDone ? card.theme.textOn : "text-[#43474D]"
                        }`}
                      >
                        <span aria-hidden="true">{isDone ? "✓" : "○"}</span>
                        <span>{isDone ? "Done" : "Pending"}</span>
                      </span>
                    </div>
                    <h3 className="flex-1 flex flex-col items-center justify-center text-center font-semibold tracking-tight text-[18px] leading-[26px] text-[#1A1C1D] tracking-tight">
                      <span>{card.title}</span>
                      <span className="font-sans text-xs font-normal text-[#565F6B] mt-0.5">
                        {card.subtitle}
                      </span>
                    </h3>
                  </button>

                  {i === 2 ? (
                    <VerticalChain active={nextDone} colorClass={card.theme.linkOn} />
                  ) : (
                    <HorizontalChain active={nextDone} colorClass={card.theme.linkOn} />
                  )}
                </div>
              );
            })}

            {/* 06: Result Card */}
            <div
              className={`h-full rounded-[20px] p-6 flex flex-col justify-between gap-4 transition-all duration-150 ${
                allDone
                  ? "bg-white border-2 border-[#05243B] shadow-sm"
                  : "bg-white/70 border border-dashed border-[#C3C7CD]"
              }`}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-xs tabular-nums ${
                      allDone
                        ? "bg-[#05243B] text-white"
                        : "bg-[#EFEDF0] text-[#43474D]"
                    }`}
                  >
                    {allDone ? "✓" : "🔒"}
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      allDone ? "text-teal-800" : "text-[#43474D]"
                    }`}
                  >
                    {allDone ? "Unlocked" : "Locked"}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-semibold text-[#1A1C1D]">
                    Assessment Result
                  </h3>
                  <p className="text-[15px] leading-[22px] text-[#43474D]">
                    {allDone
                      ? "All five modules are complete. Your personalised report is ready."
                      : "Complete all five modules to unlock your report."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenReport}
                disabled={!allDone && !hasAnyReport}
                className={`inline-flex items-center justify-center gap-1.5 text-xs font-medium px-4 py-2 rounded-[12px] border transition-colors ${
                  allDone || hasAnyReport
                    ? "bg-[#05243B] text-white border-[#05243B] hover:bg-[#1F3A52] cursor-pointer"
                    : "bg-[#EFEDF0] text-[#43474D] border-[#C3C7CD] opacity-60 cursor-not-allowed"
                }`}
              >
                <span>View report</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>

        {/* Subtle 3-Step Overview Strip */}
        <section
          aria-label="How it works"
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-[#C3C7CD]/60"
        >
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-[#05243B] tabular-nums">
              01 · Focused
            </span>
            <p className="text-[15px] leading-[24px] text-[#43474D]">
              One question at a time, with room to pause or skip when needed.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-[#05243B] tabular-nums">
              02 · Structured
            </span>
            <p className="text-[15px] leading-[24px] text-[#43474D]">
              Separates what you reported from possible interpretations.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-[#05243B] tabular-nums">
              03 · Shareable
            </span>
            <p className="text-[15px] leading-[24px] text-[#43474D]">
              Copy your answers or save a PDF report for your mentor.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
