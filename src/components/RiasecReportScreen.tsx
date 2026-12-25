"use client";

import { useState } from "react";
import { RIASEC_CATEGORIES, RIASEC_ITEMS, RIASEC_ORDER } from "@/data/riasec";
import { formatRiasecAsJson, formatRiasecAsText } from "@/lib/riasec";
import { RiasecCategoryCode, RiasecReport, RiasecSession } from "@/types/riasec";

interface RiasecReportScreenProps {
  session: RiasecSession;
  report: RiasecReport;
  onReviewAnswers: () => void;
  onRestart: () => void;
  onBackHome: () => void;
}

const BAR_COLORS: Record<RiasecCategoryCode, string> = {
  S: "bg-teal-600",
  I: "bg-sky-600",
  E: "bg-indigo-600",
  A: "bg-rose-500",
  C: "bg-amber-600",
  R: "bg-emerald-600",
};

const BADGE_COLORS = [
  "bg-teal-50 text-teal-800 border-teal-200",
  "bg-sky-50 text-sky-800 border-sky-200",
  "bg-indigo-50 text-indigo-800 border-indigo-200",
];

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

function HollandRadarChart({ report }: { report: RiasecReport }) {
  const scoreMap = new Map(report.categoryScores.map((c) => [c.code, c.percentage]));
  const cx = 160;
  const cy = 115;
  const maxR = 64;
  // R top, I top-right, A bottom-right, S bottom, E bottom-left, C top-left
  const angles = [-90, -30, 30, 90, 150, 210];

  const getPoint = (angleDeg: number, radius: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const rings = [0.33, 0.66, 1];
  const dataPoints = RIASEC_ORDER.map((code, idx) => {
    const pct = Math.max(12, scoreMap.get(code) ?? 0) / 100;
    return getPoint(angles[idx], maxR * pct);
  });
  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <svg viewBox="0 0 320 230" className="w-full max-w-[290px] mx-auto" role="img" aria-label="Holland Code hexagonal interest map">
      {/* Concentric hexagon rings */}
      {rings.map((r, idx) => {
        const pts = angles
          .map((a) => {
            const p = getPoint(a, maxR * r);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(" ");
        return (
          <polygon
            key={idx}
            points={pts}
            fill="none"
            stroke="#DFE3E9"
            strokeWidth="1"
          />
        );
      })}

      {/* Axes */}
      {angles.map((a, idx) => {
        const p = getPoint(a, maxR);
        return (
          <line
            key={idx}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke="#E3E2E4"
            strokeWidth="1"
          />
        );
      })}

      {/* Data Polygon */}
      <polygon
        points={polygonPoints}
        fill="rgba(15, 118, 110, 0.16)"
        stroke="#0F766E"
        strokeWidth="2"
      />

      {/* Data Dots */}
      {dataPoints.map((p, idx) => (
        <circle key={idx} cx={p.x} cy={p.y} r="3.5" fill="#05243B" />
      ))}

      {/* Labels */}
      {RIASEC_ORDER.map((code, idx) => {
        const p = getPoint(angles[idx], maxR + 18);
        const anchor =
          angles[idx] === -90 || angles[idx] === 90
            ? "middle"
            : angles[idx] > -90 && angles[idx] < 90
              ? "start"
              : "end";
        return (
          <text
            key={code}
            x={p.x}
            y={p.y + 3}
            textAnchor={anchor}
            fontSize="10"
            fill="#43474D"
            fontFamily="var(--font-source-code-pro), monospace"
          >
            {code} · {RIASEC_CATEGORIES[code].name}
          </text>
        );
      })}
    </svg>
  );
}

export function RiasecReportScreen({
  session,
  report,
  onReviewAnswers,
  onRestart,
  onBackHome,
}: RiasecReportScreenProps) {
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

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(formatRiasecAsText(session, report));
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2500);
    } catch {
      // Fallback via download
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(formatRiasecAsJson(session, report));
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
          <button
            type="button"
            onClick={onBackHome}
            className="text-sm font-medium text-[#1A1C1D] hover:text-[#05243B] cursor-pointer"
          >
            Personal Assessment
          </button>
          <span className="font-mono text-xs text-[#43474D] tabular-nums">
            Ref: {report.referenceId}
          </span>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-4xl mx-auto px-6 py-10 space-y-10 animate-fade-in">
        {/* Title & Actions */}
        <section className="space-y-4">
          <p className="font-mono text-xs text-[#565F6B]">
            RIASEC · {report.totalItems} Questions · {formattedDate}
          </p>
          <h1 className="font-semibold tracking-tight text-3xl sm:text-[36px] sm:leading-[44px] tracking-[-0.5px] text-[#1A1C1D]">
            Your RIASEC interest report
          </h1>
          <p className="text-base text-[#43474D] max-w-2xl">
            {report.scoringNote}
          </p>

          <div className="no-print flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopyText}
              className="rounded-lg border border-[#C3C7CD] bg-white px-4 py-2 text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
            >
              {copyStatus === "copied" ? "✓ Copied answers" : "Copy answers"}
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  formatRiasecAsText(session, report),
                  `riasec-assessment-${report.referenceId}.txt`,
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
          <div className="flex items-center justify-between">
            <h2 className="font-semibold tracking-tight text-lg text-[#1A1C1D]">
              1. Basic information
            </h2>
            <span className="text-xs text-[#73777D]">
              {report.yesNumbers.length} Yes of {report.totalItems}
            </span>
          </div>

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
                Holland Code
              </div>
              <div className="text-sm font-semibold text-[#05243B] mt-1 font-mono tracking-widest">
                {report.hollandCode}
              </div>
            </div>
          </div>
        </section>

        {/* 2. RIASEC Results + Radar Map */}
        <section className="space-y-4 border-t border-[#E3E2E4] pt-6 print-avoid-break">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold tracking-tight text-lg text-[#1A1C1D]">
              2. RIASEC results
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {report.topCategories.map((cat, idx) => (
                <span
                  key={cat.code}
                  className={`rounded-full border px-3 py-0.5 text-xs font-medium ${
                    BADGE_COLORS[idx] ?? BADGE_COLORS[2]
                  }`}
                >
                  {idx + 1}. {cat.name} ({cat.percentage}%)
                </span>
              ))}
            </div>
          </div>

          {report.tieNote && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
              {report.tieNote}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Left Bar Chart */}
            <div className="md:col-span-7 rounded-[16px] border border-[#C3C7CD]/80 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#1A1C1D]">
                  All six RIASEC scores
                </h3>
                <span className="font-mono text-xs text-indigo-700">
                  Code: {report.hollandCode.split("").join(" · ")}
                </span>
              </div>

              <div className="space-y-3.5">
                {report.categoryScores.map((cat) => (
                  <div key={cat.code} className="space-y-1">
                    <div className="flex items-baseline justify-between text-xs sm:text-sm">
                      <span className="font-medium text-[#1A1C1D]">
                        {cat.code} · {cat.name}{" "}
                        <span className="text-[#565F6B] font-normal">
                          ({RIASEC_CATEGORIES[cat.code].shortDescription})
                        </span>
                      </span>
                      <span className="font-mono text-xs text-[#43474D]">
                        {cat.score}/{cat.maxScore} ({cat.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#EFEDF0] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${BAR_COLORS[cat.code]}`}
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Radar Map */}
            <div className="md:col-span-5 rounded-[16px] border border-[#C3C7CD]/80 bg-white p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#1A1C1D]">
                  Holland Code map
                </h3>
                <span className="font-mono text-xs text-[#0F766E]">
                  {report.hollandCode}
                </span>
              </div>

              <HollandRadarChart report={report} />

              <p className="text-xs text-[#565F6B] leading-relaxed">
                {report.scopeNote}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Top Three Personality Types */}
        <section className="space-y-4 border-t border-[#E3E2E4] pt-6 print-avoid-break">
          <h2 className="font-semibold tracking-tight text-lg text-[#1A1C1D]">
            3. Top three interest areas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {report.topCategories.map((cat, idx) => {
              const info = RIASEC_CATEGORIES[cat.code];
              return (
                <div
                  key={cat.code}
                  className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 space-y-2"
                >
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#05243B]">
                    #{idx + 1} · {info.code} — {info.name} ({cat.score}/{cat.maxScore})
                  </div>
                  <p className="text-sm text-[#43474D] leading-relaxed">
                    {info.detailedDescription}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Complete Response Record */}
        <section className="space-y-4 border-t border-[#E3E2E4] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold tracking-tight text-lg text-[#1A1C1D]">
                4. Complete response record
              </h2>
              <p className="text-sm text-[#43474D]">
                Yes numbers:{" "}
                <span className="font-mono text-xs text-[#1A1C1D]">
                  {report.yesNumbers.length > 0 ? report.yesNumbers.join(", ") : "None"}
                </span>
              </p>
            </div>
            <div className="no-print flex items-center gap-2.5">
              <button
                type="button"
                onClick={onReviewAnswers}
                className="rounded-lg border border-[#C3C7CD] bg-white px-3.5 py-2 text-xs font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
              >
                Edit answers
              </button>
              <button
                type="button"
                onClick={handleCopyJson}
                className="rounded-lg bg-[#05243B] px-4 py-2 text-xs font-medium text-white hover:bg-[#1F3A52] cursor-pointer"
              >
                {copyStatus === "json_copied" ? "✓ JSON copied" : "{ } Copy full JSON record"}
              </button>
            </div>
          </div>

          <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white divide-y divide-[#EFEDF0] overflow-hidden">
            {RIASEC_ITEMS.map((item) => {
              const val = session.answers[item.id];
              const label = val === "yes" ? "Yes" : val === "no" ? "No" : "Unanswered";
              return (
                <div
                  key={item.id}
                  className="px-5 py-2.5 flex items-center justify-between gap-4 text-sm"
                >
                  <span className="text-[#1A1C1D]">
                    <span className="font-mono text-xs text-[#73777D] mr-2">
                      Q{String(item.number).padStart(2, "0")} · {item.category}
                    </span>
                    {item.statement}
                  </span>
                  <span
                    className={`font-mono text-xs px-2.5 py-0.5 rounded-full shrink-0 ${
                      val === "yes"
                        ? "bg-teal-50 text-teal-800"
                        : "bg-[#F4F3F5] text-[#565F6B]"
                    }`}
                  >
                    {label}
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
              className="text-[#565F6B] hover:text-[#1A1C1D] cursor-pointer"
            >
              Start again
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#565F6B]">Clear RIASEC answers?</span>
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
