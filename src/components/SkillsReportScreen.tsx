"use client";

import { useState } from "react";
import { SKILLS_QUESTIONS } from "@/data/skills";
import { SkillsAnswer, SkillsQuestion, SkillsSession } from "@/types/skills";

interface SkillsReportScreenProps {
  moduleTitle?: string;
  filePrefix?: string;
  questions?: SkillsQuestion[];
  session: SkillsSession;
  onEditAnswers: () => void;
  onRestart: () => void;
  onBackHome: () => void;
}

export function formatSingleModuleAnswer(
  q: SkillsQuestion,
  ans?: SkillsAnswer
): string {
  if (!ans || ans.skipped) return "Skipped";
  if (ans.notSure) return "Not sure yet";

  if (q.kind === "multi") {
    const items = [...(ans.selected ?? [])];
    if (ans.otherText?.trim()) items.push(ans.otherText.trim());
    return items.length > 0 ? items.join(", ") : "Skipped";
  }
  if (q.kind === "single") {
    return ans.otherText?.trim() || ans.choice || "Skipped";
  }
  if (q.kind === "sentence" && q.sentenceParts) {
    const blanks = ans.blanks ?? [];
    const filled = q.sentenceParts
      .map((part, idx) =>
        idx < q.sentenceParts!.length - 1
          ? `${part}${blanks[idx]?.trim() || "___"}`
          : part
      )
      .join("");
    return filled;
  }
  if (q.kind === "top3_keep1") {
    const items = [...(ans.selected ?? [])];
    if (ans.otherText?.trim()) items.push(ans.otherText.trim());
    const top = items.join(", ");
    return ans.keepOne ? `Top 3: ${top} · Kept: ${ans.keepOne}` : top || "Skipped";
  }
  if (q.kind === "level_matrix") {
    const entries = Object.entries(ans.levels ?? {});
    return entries.length > 0
      ? entries.map(([k, v]) => `${k}: ${v}`).join(" · ")
      : "Skipped";
  }
  if (q.kind === "this_or_that") {
    const entries = Object.values(ans.pairs ?? {});
    return entries.length > 0 ? entries.join(" · ") : "Skipped";
  }
  return "Skipped";
}

function formatAnswerText(
  moduleTitle: string,
  questions: SkillsQuestion[],
  session: SkillsSession
): string {
  const lines: string[] = [];
  lines.push(`${moduleTitle.toUpperCase()} — RESPONSES`);
  lines.push(`Reference ID: ${session.referenceId}`);
  lines.push("");
  questions.forEach((q) => {
    lines.push(`${q.number}. ${q.prompt}`);
    lines.push(`   ${formatSingleModuleAnswer(q, session.answers[q.id])}`);
    lines.push("");
  });
  return lines.join("\n");
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function SkillsReportScreen({
  moduleTitle = "Skills & Evidence",
  filePrefix = "skills-evidence",
  questions = SKILLS_QUESTIONS,
  session,
  onEditAnswers,
  onRestart,
  onBackHome,
}: SkillsReportScreenProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        formatAnswerText(moduleTitle, questions, session)
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback handled by download button
    }
  };

  return (
    <main className="min-h-screen px-6 py-10 sm:py-16 bg-[#FAF9FB] text-[#1A1C1D]">
      <div className="mx-auto w-full max-w-3xl space-y-8 animate-fade-in">
        <header className="space-y-3 border-b border-[#E3E2E4] pb-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#565F6B]">
            <span className="bg-[#EFEDF0] px-2.5 py-0.5 rounded text-[#1A1C1D]">
              ID: {session.referenceId}
            </span>
            <span>
              {moduleTitle} ({questions.length} Questions)
            </span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1A1C1D]">
            {moduleTitle} Summary
          </h1>
          <p className="text-sm text-[#43474D]">
            Your answers in your own words—saved in this browser and ready to share with your mentor.
          </p>
        </header>

        <div className="no-print rounded-xl border border-[#C3C7CD]/80 bg-white p-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg bg-[#05243B] px-4 py-2 text-sm font-medium text-white hover:bg-[#1F3A52] cursor-pointer"
          >
            {copied ? "Answers Copied" : "Copy Answers"}
          </button>
          <button
            type="button"
            onClick={() =>
              triggerDownload(
                formatAnswerText(moduleTitle, questions, session),
                `${filePrefix}-${session.referenceId}.txt`,
                "text/plain;charset=utf-8"
              )
            }
            className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
          >
            Download .txt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
          >
            Print / Save PDF
          </button>
        </div>

        <div className="space-y-4">
          {questions.map((q) => {
            const ans = session.answers[q.id];
            const formatted = formatSingleModuleAnswer(q, ans);
            return (
              <section
                key={q.id}
                className="rounded-xl border border-[#E3E2E4] bg-white p-5 space-y-2 print-avoid-break"
              >
                <h2 className="text-sm font-semibold text-[#1A1C1D]">
                  {q.number}. {q.prompt}
                </h2>
                <p
                  dir="auto"
                  className="text-sm text-[#43474D] whitespace-pre-wrap leading-relaxed"
                >
                  {formatted}
                </p>
              </section>
            );
          })}
        </div>

        <footer className="no-print pt-4 border-t border-[#E3E2E4] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-lg bg-[#05243B] px-4 py-2 text-sm font-medium text-white hover:bg-[#1F3A52] cursor-pointer"
            >
              Back to Assessment Path
            </button>
            <button
              type="button"
              onClick={onEditAnswers}
              className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
            >
              Edit Answers
            </button>
          </div>
          <button
            type="button"
            onClick={onRestart}
            className="text-sm text-[#565F6B] underline underline-offset-4 hover:text-[#1A1C1D] cursor-pointer"
          >
            Restart Module
          </button>
        </footer>
      </div>
    </main>
  );
}
