"use client";

import { useEffect, useState } from "react";
import type { AiMentorReport } from "@/app/api/mentor-summary/route";
import { RIASEC_CATEGORIES, RIASEC_ORDER } from "@/data/riasec";
import {
  CombinedReportData,
  formatCombinedReportAsText,
} from "@/lib/combinedReport";
import type { MenteeProfile } from "@/lib/menteeStorage";
import { RiasecCategoryCode, RiasecReport } from "@/types/riasec";

interface CombinedReportScreenProps {
  menteeProfile: MenteeProfile;
  data: CombinedReportData;
  onBackHome: () => void;
}

type ReportTab = "overview" | "interests_skills" | "goals_context" | "full_record";

const BAR_COLORS: Record<RiasecCategoryCode, string> = {
  S: "bg-teal-600",
  I: "bg-sky-600",
  E: "bg-indigo-600",
  A: "bg-rose-500",
  C: "bg-amber-600",
  R: "bg-emerald-600",
};

const RING_COLORS = ["#0D9488", "#4F46E5", "#0284C7"];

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

function HollandRadarChart({
  report,
  activeCode,
}: {
  report: RiasecReport;
  activeCode: RiasecCategoryCode;
}) {
  const scoreMap = new Map(report.categoryScores.map((c) => [c.code, c.percentage]));
  const cx = 160;
  const cy = 115;
  const maxR = 64;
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
    <svg
      viewBox="0 0 320 230"
      className="w-full max-w-[290px] mx-auto"
      role="img"
      aria-label="Holland Code hexagonal interest map"
    >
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
      <polygon
        points={polygonPoints}
        fill="rgba(13, 148, 136, 0.18)"
        stroke="#0D9488"
        strokeWidth="2"
      />
      {dataPoints.map((p, idx) => {
        const isActive = RIASEC_ORDER[idx] === activeCode;
        return (
          <circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r={isActive ? "5" : "3.5"}
            fill={isActive ? "#0D9488" : "#05243B"}
          />
        );
      })}
      {RIASEC_ORDER.map((code, idx) => {
        const p = getPoint(angles[idx], maxR + 18);
        const isActive = code === activeCode;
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
            fontWeight={isActive ? "600" : "400"}
            fill={isActive ? "#0F766E" : "#43474D"}
            fontFamily="var(--font-source-code-pro), monospace"
          >
            {code} · {RIASEC_CATEGORIES[code].name}
          </text>
        );
      })}
    </svg>
  );
}

function ProgressRing({
  percentage,
  color,
  label,
  sublabel,
}: {
  percentage: number;
  color: string;
  label: string;
  sublabel: string;
}) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center text-center gap-2">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={radius} fill="none" stroke="#EFEDF0" strokeWidth="5" />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute font-mono text-xs font-semibold text-[#1A1C1D]">
          {percentage}%
        </span>
      </div>
      <div>
        <div className="text-sm font-medium text-[#1A1C1D]">{label}</div>
        <div className="text-xs text-[#565F6B]">{sublabel}</div>
      </div>
    </div>
  );
}

export function CombinedReportScreen({
  menteeProfile,
  data,
  onBackHome,
}: CombinedReportScreenProps) {
  const menteeName = menteeProfile.name;
  const [activeTab, setActiveTab] = useState<ReportTab>("overview");
  const [inspectedTrait, setInspectedTrait] = useState<RiasecCategoryCode>(
    data.riasecReport?.topCategories[0]?.code ?? "S"
  );
  const [agreedSteps, setAgreedSteps] = useState<Record<number, boolean>>({});
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "json_copied">("idle");
  const autoSubmitKey = `auto_submitted_${menteeName || "anon"}_${data.riasecReport?.referenceId ?? "v1"}`;
  const [sendStatus, setSendStatus] = useState<"idle" | "sending" | "sent" | "error">(() => {
    if (data.completedCount < 5) return "idle";
    if (typeof window !== "undefined" && window.sessionStorage.getItem(autoSubmitKey)) {
      return "sent";
    }
    return "sending";
  });
  const [sendError, setSendError] = useState<string>("");
  const [aiStatus, setAiStatus] = useState<"idle" | "loading" | "done" | "error">(
    data.completedCount > 0 ? "loading" : "idle"
  );
  const [aiReport, setAiReport] = useState<AiMentorReport | null>(null);
  const [aiError, setAiError] = useState<string>("");
  const [customKey, setCustomKey] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem("mentor_gemini_api_key") ?? "";
  });

  const formattedDate = (() => {
    try {
      return new Date(data.generatedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return data.generatedAt;
    }
  })();

  const runAiGeneration = (keyOverride?: string) => {
    if (data.completedCount === 0) return;
    setAiStatus("loading");
    setAiError("");
    const keyToSend = (keyOverride ?? customKey).trim();
    fetch("/api/mentor-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportText: formatCombinedReportAsText(data),
        ...(keyToSend ? { apiKey: keyToSend } : {}),
      }),
    })
      .then(async (res) => {
        const json = (await res.json()) as { report?: AiMentorReport; error?: string };
        if (!res.ok || !json.report) {
          setAiStatus("error");
          setAiError(json.error ?? "Could not generate AI mentor report.");
          return;
        }
        setAiReport(json.report);
        setAiStatus("done");
      })
      .catch(() => {
        setAiStatus("error");
        setAiError("Network error while contacting mentor summary API.");
      });
  };

  useEffect(() => {
    if (data.completedCount === 0) return;
    let cancelled = false;
    const savedKey =
      typeof window !== "undefined"
        ? window.localStorage.getItem("mentor_gemini_api_key")?.trim() ?? ""
        : "";
    fetch("/api/mentor-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportText: formatCombinedReportAsText(data),
        ...(savedKey ? { apiKey: savedKey } : {}),
      }),
    })
      .then(async (res) => {
        const json = (await res.json()) as { report?: AiMentorReport; error?: string };
        if (cancelled) return;
        if (!res.ok || !json.report) {
          setAiStatus("error");
          setAiError(json.error ?? "Could not generate AI mentor report.");
          return;
        }
        setAiReport(json.report);
        setAiStatus("done");
      })
      .catch(() => {
        if (cancelled) return;
        setAiStatus("error");
        setAiError("Network error while contacting mentor summary API.");
      });
    return () => {
      cancelled = true;
    };
  }, [data]);

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(formatCombinedReportAsText(data));
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2500);
    } catch {
      // Fallback handled by download
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopyStatus("json_copied");
      window.setTimeout(() => setCopyStatus("idle"), 2500);
    } catch {
      // Fallback handled by download
    }
  };

  const handleSendToAdmin = async () => {
    setSendStatus("sending");
    setSendError("");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          menteeName: menteeName || "Anonymous",
          hollandCode: data.riasecReport?.hollandCode ?? null,
          completedModules: data.completedCount,
          reportData: { ...data, menteeProfile },
          aiReport: aiReport ?? null,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSendStatus("error");
        setSendError(json.error ?? "Could not send report to admin.");
        return;
      }
      setSendStatus("sent");
    } catch {
      setSendStatus("error");
      setSendError("Network error while sending report to admin.");
    }
  };

  // Automatically submit to Admin (Supabase) once all 5 modules are completed
  useEffect(() => {
    if (data.completedCount < 5) return;
    if (aiStatus === "loading") return; // Wait for AI synthesis if still running
    if (typeof window !== "undefined" && window.sessionStorage.getItem(autoSubmitKey)) {
      return;
    }

    let cancelled = false;
    fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        menteeName: menteeName || "Anonymous",
        hollandCode: data.riasecReport?.hollandCode ?? null,
        completedModules: data.completedCount,
        reportData: { ...data, menteeProfile },
        aiReport: aiReport ?? null,
      }),
    })
      .then(async (res) => {
        const json = (await res.json()) as { error?: string };
        if (cancelled) return;
        if (!res.ok) {
          setSendStatus("error");
          setSendError(json.error ?? "Could not send report to admin.");
          return;
        }
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(autoSubmitKey, "1");
        }
        setSendStatus("sent");
      })
      .catch(() => {
        if (cancelled) return;
        setSendStatus("error");
        setSendError("Network error while sending report to admin.");
      });

    return () => {
      cancelled = true;
    };
  }, [data, menteeName, aiStatus, aiReport, autoSubmitKey]);
  const hollandCode = data.riasecReport?.hollandCode ?? "—";
  const inspectedScore = data.riasecReport?.categoryScores.find(
    (c) => c.code === inspectedTrait
  );
  const inspectedInfo = RIASEC_CATEGORIES[inspectedTrait];

  const discussionPrompts = (
    aiReport?.mentorPrompts?.length ? aiReport.mentorPrompts : data.areasToExplore
  ).slice(0, 3);
  const agreedCount = Object.values(agreedSteps).filter(Boolean).length;

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip bg-[#FAF9FB] text-[#1A1C1D]">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 no-print" aria-hidden="true">
        <div
          className="absolute -top-32 -right-24 w-[520px] h-[520px] rounded-full"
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

      {/* Minimal Top Bar — Just Name */}
      <header className="no-print sticky top-4 z-20 w-full max-w-4xl mx-auto px-6 pt-4">
        <div className="bg-white/90 backdrop-blur-md border border-[#C3C7CD]/80 rounded-full shadow-sm px-6 py-2.5 flex items-center justify-center">
          <button
            type="button"
            onClick={onBackHome}
            className="text-sm font-medium text-[#1A1C1D] tracking-tight cursor-pointer"
          >
            Personal Assessment
          </button>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-4xl mx-auto px-6 py-8 space-y-6 animate-fade-in">
        {/* Hero Summary Card */}
        <section className="rounded-[20px] border border-[#C3C7CD]/80 bg-white/95 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#565F6B]">
                <span className="w-2 h-2 rounded-full bg-teal-600" aria-hidden="true" />
                <span>
                  {menteeName ? `${menteeName} · ` : ""}
                  {formattedDate} · {data.completedCount} of 5 modules completed
                </span>
              </div>

              <h1 className="text-3xl sm:text-[34px] sm:leading-[42px] font-semibold tracking-tight text-[#1A1C1D]">
                Personal discovery report
              </h1>

              {data.riasecReport && (
                <div className="flex flex-wrap items-center gap-2">
                  {data.riasecReport.topCategories.map((cat, idx) => (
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
              )}

              <div className="no-print flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleSendToAdmin}
                  disabled={sendStatus === "sending" || sendStatus === "sent"}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors cursor-pointer ${
                    sendStatus === "sent"
                      ? "bg-teal-700"
                      : "bg-[#05243B] hover:bg-[#1F3A52]"
                  } disabled:opacity-75`}
                >
                  {sendStatus === "sending"
                    ? "Sending to Admin..."
                    : sendStatus === "sent"
                      ? "✓ Sent to Admin"
                      : "Send to Admin"}
                </button>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="rounded-full border border-[#C3C7CD] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
                >
                  {copyStatus === "copied" ? "✓ Copied summary" : "Copy summary"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      formatCombinedReportAsText(data),
                      "mentor-assessment-report.txt",
                      "text/plain;charset=utf-8"
                    )
                  }
                  className="rounded-full border border-[#C3C7CD] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
                >
                  Download .txt
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-full border border-[#C3C7CD] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
                >
                  Print / Save PDF
                </button>
              </div>
            </div>

            {/* Right Holland Code Badge Card */}
            <div className="rounded-[16px] border border-[#E3E2E4] bg-[#FAF9FB] p-5 flex flex-col items-center justify-center text-center min-w-[170px] shrink-0">
              <div className="w-14 h-14 rounded-full border-2 border-teal-600 bg-white flex items-center justify-center font-mono text-base font-semibold text-[#05243B] tracking-widest">
                {hollandCode}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#565F6B] mt-2.5">
                Holland Code
              </div>
              <div className="text-xs text-[#43474D] mt-0.5">
                {data.riasecReport
                  ? data.riasecReport.topCategories.map((c) => c.name).join(" · ")
                  : "Complete RIASEC"}
              </div>
            </div>
          </div>

          {sendStatus === "error" && (
            <div className="no-print rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-2.5 text-xs text-rose-900">
              {sendError}
            </div>
          )}

          {aiStatus === "loading" && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-4 py-2.5 text-xs text-indigo-900">
              Generating personalized AI mentor synthesis from your answers…
            </div>
          )}

          {aiStatus === "error" && (
            <div className="no-print rounded-xl border border-amber-200 bg-amber-50/80 p-4 space-y-2.5 text-xs text-amber-950">
              <div>{aiError} (Showing your structured rule-based report below.)</div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  value={customKey}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomKey(val);
                    if (typeof window !== "undefined") {
                      window.localStorage.setItem("mentor_gemini_api_key", val);
                    }
                  }}
                  placeholder="Optional: paste Gemini API key for this browser"
                  className="flex-1 min-w-[220px] rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-[#1A1C1D] focus:border-[#05243B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => runAiGeneration(customKey)}
                  className="rounded-lg bg-[#05243B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1F3A52] cursor-pointer"
                >
                  Use key &amp; generate
                </button>
              </div>
            </div>
          )}

          {/* 5-Module Pill Strip */}
          <div className="border-t border-[#E3E2E4] pt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal-50 border border-teal-200 text-teal-800 px-2.5 py-0.5 font-mono text-[11px]">
                RIASEC
              </span>
              <span className="rounded-full bg-sky-50 border border-sky-200 text-sky-800 px-2.5 py-0.5 font-mono text-[11px]">
                Skills &amp; evidence
              </span>
              <span className="rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 px-2.5 py-0.5 font-mono text-[11px]">
                Values assessment
              </span>
              <span className="rounded-full bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-0.5 font-mono text-[11px]">
                Learning preferences
              </span>
              <span className="rounded-full bg-rose-50 border border-rose-200 text-rose-800 px-2.5 py-0.5 font-mono text-[11px]">
                Dreams &amp; goals
              </span>
            </div>
            <span className="font-mono text-xs text-[#565F6B]">
              {data.completedCount} / 5 complete
            </span>
          </div>
        </section>

        {/* Centered Pill Tab Switcher */}
        <div className="no-print flex justify-center">
          <div
            role="tablist"
            aria-label="Report sections"
            className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#C3C7CD]/80 bg-white/95 p-1 shadow-sm"
          >
            {[
              { id: "overview" as const, label: "Overview" },
              { id: "interests_skills" as const, label: "Interests & Skills" },
              { id: "goals_context" as const, label: "Goals & Context" },
              { id: "full_record" as const, label: "Full Record" },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#05243B] text-white"
                      : "text-[#43474D] hover:text-[#1A1C1D]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {data.riasecReport ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Left: Work personality Radar + Inspected trait box */}
                <div className="md:col-span-5 rounded-[20px] border border-[#C3C7CD]/80 bg-white p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#1A1C1D]">
                      Interest profile
                    </h2>
                    <span className="font-mono text-xs text-[#565F6B]">
                      {data.riasecReport.hollandCode} Profile
                    </span>
                  </div>

                  <HollandRadarChart
                    report={data.riasecReport}
                    activeCode={inspectedTrait}
                  />

                  <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 text-xs sm:text-sm text-[#1A1C1D] leading-relaxed space-y-2">
                    <p>
                      <span className="font-semibold text-teal-900">
                        {inspectedInfo.name} ({inspectedScore?.percentage ?? 0}%):
                      </span>{" "}
                      {inspectedInfo.detailedDescription}
                    </p>
                    {aiReport?.riasecOverview && (
                      <p className="text-xs text-[#43474D] border-t border-teal-200/70 pt-2">
                        {aiReport.riasecOverview}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Click any trait to inspect */}
                <div className="md:col-span-7 rounded-[20px] border border-[#C3C7CD]/80 bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#1A1C1D]">
                      Click any trait to inspect
                    </h2>
                    <span className="font-mono text-xs text-indigo-700">
                      Code: {data.riasecReport.hollandCode.split("").join(" · ")}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {data.riasecReport.categoryScores.map((cat) => {
                      const isSelected = cat.code === inspectedTrait;
                      return (
                        <button
                          key={cat.code}
                          type="button"
                          onClick={() => setInspectedTrait(cat.code)}
                          className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer space-y-1.5 ${
                            isSelected
                              ? "border-teal-300 bg-teal-50/40"
                              : "border-transparent hover:bg-[#FAF9FB]"
                          }`}
                        >
                          <div className="flex items-baseline justify-between text-xs sm:text-sm">
                            <span className="font-medium text-[#1A1C1D]">
                              {cat.code} · {cat.name}{" "}
                              <span className="text-[#565F6B] font-normal">
                                ({RIASEC_CATEGORIES[cat.code].shortDescription})
                              </span>
                            </span>
                            <span className="font-mono text-xs text-[#43474D]">
                              {cat.percentage}%
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#EFEDF0] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${BAR_COLORS[cat.code]}`}
                              style={{ width: `${cat.percentage}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-[20px] border border-[#C3C7CD]/80 bg-white p-6 text-sm text-[#565F6B]">
                Complete Module 01 (RIASEC) to view your interactive Holland Code profile.
              </div>
            )}

            {/* Mentor Discussion Plan */}
            <section className="space-y-4 pt-2">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold tracking-tight text-[#1A1C1D]">
                  Mentor discussion plan
                </h2>
                <span className="font-mono text-xs rounded-full border border-indigo-200 bg-indigo-50/70 text-indigo-800 px-3 py-0.5">
                  {agreedCount} / {discussionPrompts.length || 3} agreed
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-teal-50/50 p-5 space-y-2">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-teal-800">
                    Possible Strengths
                  </div>
                  {(aiReport?.possibleStrengths?.length
                    ? aiReport.possibleStrengths
                    : data.youCan.slice(0, 3)
                  ).length > 0 ? (
                    <ul className="space-y-1.5 text-sm text-[#1A1C1D]">
                      {(aiReport?.possibleStrengths?.length
                        ? aiReport.possibleStrengths
                        : data.youCan.slice(0, 3)
                      ).map((s, i) => (
                        <li key={i} dir="auto">
                          • {s}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#565F6B]">
                      Complete Session 2 to highlight demonstrated strengths.
                    </p>
                  )}
                </div>

                <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-indigo-50/50 p-5 space-y-2">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-indigo-800">
                    Areas to Explore
                  </div>
                  {(aiReport?.skillsToDevelop?.length
                    ? aiReport.skillsToDevelop
                    : data.areasToExplore
                  ).length > 0 ? (
                    <ul className="space-y-1.5 text-sm text-[#1A1C1D]">
                      {(aiReport?.skillsToDevelop?.length
                        ? aiReport.skillsToDevelop
                        : data.areasToExplore
                      ).map((s, i) => (
                        <li key={i} dir="auto">
                          • {s}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#565F6B]">
                      Complete sessions to surface areas to explore together.
                    </p>
                  )}
                </div>
              </div>

              {discussionPrompts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {discussionPrompts.map((prompt, idx) => {
                    const isAgreed = Boolean(agreedSteps[idx]);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setAgreedSteps((prev) => ({
                            ...prev,
                            [idx]: !prev[idx],
                          }))
                        }
                        aria-pressed={isAgreed}
                        className={`text-left rounded-[16px] border p-5 space-y-2.5 transition-colors cursor-pointer ${
                          isAgreed
                            ? "border-teal-500 bg-teal-50/40"
                            : "border-[#C3C7CD]/80 bg-white hover:border-[#73777D]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-indigo-700">
                            0{idx + 1} · Discuss
                          </span>
                          <span
                            className={`h-5 w-5 rounded-full border flex items-center justify-center text-[11px] ${
                              isAgreed
                                ? "border-teal-600 bg-teal-600 text-white"
                                : "border-[#C3C7CD]"
                            }`}
                            aria-hidden="true"
                          >
                            {isAgreed ? "✓" : ""}
                          </span>
                        </div>
                        <p className="text-sm text-[#1A1C1D] leading-relaxed">
                          {prompt}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: INTERESTS & SKILLS */}
        {activeTab === "interests_skills" && (
          <div className="space-y-6">
            {data.riasecReport && (
              <div className="rounded-[20px] border border-[#C3C7CD]/80 bg-white p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
                {data.riasecReport.topCategories.map((cat, idx) => (
                  <ProgressRing
                    key={cat.code}
                    percentage={cat.percentage}
                    color={RING_COLORS[idx] ?? "#05243B"}
                    label={cat.name}
                    sublabel={RIASEC_CATEGORIES[cat.code].shortDescription}
                  />
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-sky-700">
                  You Can (Skills &amp; Examples)
                </div>
                {data.youCan.length > 0 ? (
                  <ul className="space-y-2 text-sm text-[#1A1C1D] leading-relaxed">
                    {data.youCan.map((s, i) => (
                      <li key={i} dir="auto">• {s}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#73777D] italic">
                    Complete Session 2 to record what you can do.
                  </p>
                )}
              </div>

              <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                  You Learn Best (Method, Time &amp; Blockers)
                </div>
                {data.youLearnBest.length > 0 ? (
                  <ul className="space-y-2 text-sm text-[#1A1C1D] leading-relaxed">
                    {data.youLearnBest.map((t, i) => (
                      <li key={i} dir="auto">• {t}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#73777D] italic">
                    Complete Session 4 to see how you learn best.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GOALS & CONTEXT */}
        {activeTab === "goals_context" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-indigo-700">
                  You Care About (Top Value &amp; Choices)
                </div>
                {data.youCareAbout.length > 0 ? (
                  <ul className="space-y-2 text-sm text-[#1A1C1D] leading-relaxed">
                    {data.youCareAbout.map((v, i) => (
                      <li key={i} dir="auto">• {v}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#73777D] italic">
                    Complete Session 3 to record what matters to you.
                  </p>
                )}
              </div>

              <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-rose-700">
                  You Are Heading To (Dream, Obstacle &amp; This Week’s Step)
                </div>
                {data.youAreHeadingTo.length > 0 ? (
                  <ul className="space-y-2 text-sm text-[#1A1C1D] leading-relaxed">
                    {data.youAreHeadingTo.map((d, i) => (
                      <li key={i} dir="auto">• {d}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#73777D] italic">
                    Complete Session 5 to record where you want to go.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-[16px] border border-[#C3C7CD]/80 bg-white p-5 space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#565F6B]">
                Unclear or Incomplete Areas (Do Not Guess)
              </div>
              {(aiReport?.unclearAreas?.length ? aiReport.unclearAreas : data.unclearAreas).length > 0 ? (
                <ul className="space-y-1.5 text-sm text-[#43474D]">
                  {(aiReport?.unclearAreas?.length ? aiReport.unclearAreas : data.unclearAreas).map((u, i) => (
                    <li key={i} dir="auto">• {u}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-teal-800">All 5 modules have been answered.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: FULL RECORD */}
        {activeTab === "full_record" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-[#1A1C1D]">
                  Complete response record
                </h2>
                <p className="text-sm text-[#43474D]">
                  Structured JSON record of all completed modules for mentor review or AI analysis.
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
              <div className="px-5 py-2.5 bg-[#FAF9FB] flex items-center justify-between text-xs font-mono text-[#565F6B]">
                <span>Record preview · {data.completedCount} of 5 modules</span>
                <span>Format: JSON / Text</span>
              </div>
              <div className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 text-sm">
                <span className="text-[#1A1C1D]">
                  <span className="font-mono text-xs text-[#73777D] mr-2">01 · RIASEC</span>
                  Holland Code &amp; 6 category scores
                </span>
                <span className="font-mono text-xs text-[#43474D]">
                  {data.riasecReport ? data.riasecReport.hollandCode : "Not completed"}
                </span>
              </div>
              <div className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 text-sm">
                <span className="text-[#1A1C1D]">
                  <span className="font-mono text-xs text-[#73777D] mr-2">02 · Skills</span>
                  You can (skills &amp; examples)
                </span>
                <span className="font-mono text-xs text-[#43474D]">
                  {data.youCan.length > 0 ? `${data.youCan.length} answered` : "Pending"}
                </span>
              </div>
              <div className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 text-sm">
                <span className="text-[#1A1C1D]">
                  <span className="font-mono text-xs text-[#73777D] mr-2">03 · Values</span>
                  You care about (top value &amp; choices)
                </span>
                <span className="font-mono text-xs text-[#43474D]">
                  {data.youCareAbout.length > 0 ? `${data.youCareAbout.length} answered` : "Pending"}
                </span>
              </div>
              <div className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 text-sm">
                <span className="text-[#1A1C1D]">
                  <span className="font-mono text-xs text-[#73777D] mr-2">04 · Learning</span>
                  You learn best (method, time &amp; blockers)
                </span>
                <span className="font-mono text-xs text-[#43474D]">
                  {data.youLearnBest.length > 0 ? `${data.youLearnBest.length} answered` : "Pending"}
                </span>
              </div>
              <div className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 text-sm">
                <span className="text-[#1A1C1D]">
                  <span className="font-mono text-xs text-[#73777D] mr-2">05 · Dreams</span>
                  You are heading to (dream, obstacle &amp; step)
                </span>
                <span className="font-mono text-xs text-[#43474D]">
                  {data.youAreHeadingTo.length > 0 ? `${data.youAreHeadingTo.length} answered` : "Pending"}
                </span>
              </div>
            </div>
          </section>
        )}

        <footer className="no-print pt-4 pb-10 border-t border-[#E3E2E4] flex flex-wrap items-center justify-between gap-4 text-sm">
          <button
            type="button"
            onClick={onBackHome}
            className="text-[#43474D] hover:text-[#1A1C1D] font-medium cursor-pointer"
          >
            ← Back to Assessment Path
          </button>
          <span className="text-xs text-[#73777D]">
            Helps discover possibilities—not decide anyone’s future
          </span>
        </footer>
      </main>
    </div>
  );
}
