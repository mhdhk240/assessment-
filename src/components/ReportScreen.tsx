"use client";

import { useState } from "react";
import { ASSESSMENT_QUESTIONS } from "@/data/questions";
import { formatAnswersAsJson, formatAnswersAsText } from "@/lib/report";
import {
  AssessmentReport,
  AssessmentSession,
  ReportSection,
} from "@/types/assessment";

interface ReportScreenProps {
  session: AssessmentSession;
  report: AssessmentReport;
  onRestart: () => void;
  onBackHome: () => void;
}

function SectionBlock({
  number,
  section,
  accentClass = "text-indigo-700",
}: {
  number: number;
  section: ReportSection;
  accentClass?: string;
}) {
  return (
    <section className="space-y-4 border-t border-[#E3E2E4] pt-6 print-avoid-break">
      <h2 className="font-semibold tracking-tight text-lg text-[#1A1C1D]">
        {number}. {section.title}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 space-y-2.5">
          <div className={`font-mono text-[11px] uppercase tracking-wider ${accentClass}`}>
            Based on your answers
          </div>
          <ul className="space-y-2 text-sm text-[#1A1C1D] leading-relaxed">
            {section.reportedFacts.map((fact, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-[#05243B] select-none" aria-hidden="true">
                  •
                </span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 space-y-2.5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#565F6B]">
            Possible interpretation
          </div>
          <div className="space-y-2 text-sm text-[#43474D] leading-relaxed">
            {section.interpretations.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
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

export function ReportScreen({ session, report, onRestart, onBackHome }: ReportScreenProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "json_copied">("idle");
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);

  const formattedDate = (() => {
    try {
      return new Date(report.completedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return report.completedAt;
    }
  })();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatAnswersAsText(session, report));
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2500);
    } catch {
      // Fallback via download
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(formatAnswersAsJson(session, report));
      setCopyStatus("json_copied");
      window.setTimeout(() => setCopyStatus("idle"), 2500);
    } catch {
      // Fallback via download
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip bg-[#FAF9FB] text-[#1A1C1D]">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 no-print" aria-hidden="true">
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
      </div>

      {/* Floating Pill Header */}
      <header className="no-print relative z-10 w-full max-w-4xl mx-auto px-6 pt-6">
        <div className="bg-white/90 backdrop-blur-md border border-[#C3C7CD]/80 rounded-full shadow-sm px-6 py-2.5 flex items-center justify-between gap-4">
          <span className="text-sm font-medium text-[#1A1C1D]">
            Personal Assessment
          </span>
          <span className="font-mono text-xs text-[#43474D] tabular-nums">
            Ref: {report.referenceId}
          </span>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-4xl mx-auto px-6 py-10 space-y-10 animate-fade-in">
        {/* Title & Actions */}
        <section className="space-y-4">
          <p className="font-mono text-xs text-[#565F6B]">
            Personal Assessment · {formattedDate}
          </p>
          <h1 className="font-semibold tracking-tight text-3xl sm:text-[36px] sm:leading-[44px] tracking-[-0.5px] text-[#1A1C1D]">
            Your assessment report
          </h1>
          <p className="text-base text-[#43474D] max-w-2xl">
            {report.transparencyNote}
          </p>

          <div className="no-print flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
            >
              {copyStatus === "copied" ? "✓ Copied answers" : "Copy answers"}
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  formatAnswersAsText(session, report),
                  `personal-assessment-${report.referenceId}.txt`,
                  "text/plain;charset=utf-8"
                )
              }
              className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
            >
              Download report
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
            >
              Print / Save PDF
            </button>
          </div>
        </section>

        {/* 1. Basic Information */}
        <section className="space-y-3 border-t border-[#E3E2E4] pt-6 print-avoid-break">
          <h2 className="font-semibold tracking-tight text-lg text-[#1A1C1D]">
            1. Basic information
          </h2>
          <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#565F6B]">
                Reference ID
              </div>
              <div className="text-sm font-medium text-[#1A1C1D] mt-1 font-mono">
                {report.referenceId}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#565F6B]">
                Assessment Date
              </div>
              <div className="text-sm font-medium text-[#1A1C1D] mt-1">
                {formattedDate}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#565F6B]">
                Questions Answered
              </div>
              <div className="text-sm font-medium text-[#1A1C1D] mt-1">
                {report.answeredCount} of {report.totalQuestions}
                {report.skippedCount > 0 ? ` (${report.skippedCount} skipped)` : ""}
              </div>
            </div>
          </div>
        </section>

        <SectionBlock number={2} section={report.currentPosition} accentClass="text-sky-700" />
        <SectionBlock number={3} section={report.possibleStrengths} accentClass="text-teal-700" />
        <SectionBlock number={4} section={report.developmentAreas} accentClass="text-indigo-700" />
        <SectionBlock number={5} section={report.interestsAndDirection} accentClass="text-sky-700" />
        <SectionBlock number={6} section={report.possibleBarriers} accentClass="text-amber-700" />

        {/* 7. Top Three Priorities */}
        <section className="space-y-4 border-t border-[#E3E2E4] pt-6 print-avoid-break">
          <h2 className="font-semibold tracking-tight text-lg text-[#1A1C1D]">
            7. Top Three Priorities
          </h2>

          {report.suggestedPriorities.length === 0 ? (
            <p className="text-sm text-[#43474D]">
              Complete more questions to surface up to three areas worth exploring next.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {report.suggestedPriorities.map((priority, idx) => (
                <div
                  key={idx}
                  className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 space-y-2"
                >
                  <div className="font-mono text-[11px] uppercase tracking-wider text-teal-800">
                    Priority 0{idx + 1} · {priority.title}
                  </div>
                  <p className="text-sm text-[#1A1C1D] leading-relaxed">
                    {priority.reason}
                  </p>
                  <p className="text-xs text-[#43474D] leading-relaxed">
                    {priority.nextExploration}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 8. Complete Response Record */}
        <section className="space-y-4 border-t border-[#E3E2E4] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold tracking-tight text-lg text-[#1A1C1D]">
                8. Complete response record
              </h2>
              <p className="text-sm text-[#43474D]">
                Full record of all {report.totalQuestions} questions, answers, and skipped items.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyJson}
              className="no-print rounded-lg bg-[#05243B] px-4 py-2 text-xs font-medium text-white hover:bg-[#1F3A52] cursor-pointer"
            >
              {copyStatus === "json_copied" ? "✓ JSON copied" : "{ } Copy full JSON record"}
            </button>
          </div>

          <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white divide-y divide-[#EFEDF0] overflow-hidden">
            {ASSESSMENT_QUESTIONS.map((q, idx) => {
              const raw = session.answers[q.id];
              const isSkipped =
                !raw || raw === "SKIPPED" || (Array.isArray(raw) && raw.length === 0);
              const selectedLabels = isSkipped
                ? []
                : q.options
                    .filter((o) => (Array.isArray(raw) ? raw : [raw]).includes(o.value))
                    .map((o) => o.label);

              return (
                <div
                  key={q.id}
                  className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <span className="text-[#1A1C1D]">
                    <span className="font-mono text-xs text-[#73777D] mr-2">
                      Q{String(idx + 1).padStart(2, "0")}
                    </span>
                    {q.prompt}
                  </span>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      isSkipped ? "text-amber-700 font-mono" : "text-[#43474D]"
                    }`}
                  >
                    {isSkipped ? "Skipped" : selectedLabels.join(", ")}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Footer */}
        <footer className="no-print pt-4 pb-10 border-t border-[#E3E2E4] flex flex-wrap items-center justify-between gap-4 text-sm">
          <button
            type="button"
            onClick={onBackHome}
            className="text-[#43474D] hover:text-[#1A1C1D] font-medium cursor-pointer"
          >
            ← Back to Assessment Path
          </button>

          {!showRestartConfirm ? (
            <button
              type="button"
              onClick={() => setShowRestartConfirm(true)}
              className="text-[#43474D] hover:text-[#1A1C1D] font-medium cursor-pointer"
            >
              Start again
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#565F6B]">Clear all answers?</span>
              <button
                type="button"
                onClick={onRestart}
                className="rounded-lg bg-[#05243B] px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
              >
                Yes, restart
              </button>
              <button
                type="button"
                onClick={() => setShowRestartConfirm(false)}
                className="text-xs text-[#565F6B] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </footer>
      </main>
    </div>
  );
}
