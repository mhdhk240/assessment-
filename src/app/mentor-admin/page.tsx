"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AiMentorReport } from "@/app/api/mentor-summary/route";
import { RIASEC_CATEGORIES } from "@/data/riasec";
import type { CombinedReportData } from "@/lib/combinedReport";
import type { MenteeProfile } from "@/lib/menteeStorage";
import type { AssessmentSubmissionRecord } from "@/lib/supabase";
import type { RiasecCategoryCode } from "@/types/riasec";

const BAR_COLORS: Record<RiasecCategoryCode, string> = {
  S: "bg-teal-600",
  I: "bg-sky-600",
  E: "bg-indigo-600",
  A: "bg-rose-500",
  C: "bg-amber-600",
  R: "bg-emerald-600",
};

const ADMIN_SESSION_KEY = "mentor_admin_pass_v1";

export default function MentorAdminPanelPage() {
  const [password, setPassword] = useState("");
  const [authedPass, setAuthedPass] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) ?? "";
  });
  const [authError, setAuthError] = useState("");
  const [submissions, setSubmissions] = useState<AssessmentSubmissionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fetchSubmissions = useCallback(async (pass: string) => {
    setLoading(true);
    setError("");
    setAuthError("");
    try {
      const res = await fetch("/api/submissions", {
        cache: "no-store",
        headers: { "x-admin-password": pass },
      });
      const json = (await res.json()) as {
        submissions?: AssessmentSubmissionRecord[];
        error?: string;
      };
      if (res.status === 401) {
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
        }
        setAuthedPass("");
        setAuthError("Incorrect password. Please try again.");
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setError(json.error ?? "Failed to load submissions.");
        setLoading(false);
        return;
      }
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, pass);
      }
      setAuthedPass(pass);
      const list = json.submissions ?? [];
      setSubmissions(list);
      if (list.length > 0) {
        setSelectedId((prev) => prev ?? list[0].id);
      }
    } catch {
      setError("Network error while loading submissions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authedPass) return;
    let cancelled = false;
    fetch("/api/submissions", {
      cache: "no-store",
      headers: { "x-admin-password": authedPass },
    })
      .then(async (res) => {
        const json = (await res.json()) as {
          submissions?: AssessmentSubmissionRecord[];
          error?: string;
        };
        if (cancelled) return;
        if (res.status === 401) {
          window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
          setAuthedPass("");
          return;
        }
        if (!res.ok) {
          setError(json.error ?? "Failed to load submissions.");
          return;
        }
        const list = json.submissions ?? [];
        setSubmissions(list);
        if (list.length > 0) {
          setSelectedId((prev) => prev ?? list[0].id);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Network error while loading submissions.");
      });
    return () => {
      cancelled = true;
    };
  }, [authedPass]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    fetchSubmissions(password.trim());
  };

  const handleLock = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
    setAuthedPass("");
    setPassword("");
    setSubmissions([]);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter(
      (s) =>
        s.mentee_name.toLowerCase().includes(q) ||
        (s.holland_code ?? "").toLowerCase().includes(q)
    );
  }, [submissions, search]);

  const active =
    filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? null;

  const reportData = (active?.report_data ?? null) as unknown as (CombinedReportData & {
    menteeProfile?: MenteeProfile;
  }) | null;
  const aiReport = (active?.ai_report ?? null) as unknown as AiMentorReport | null;

  if (!authedPass) {
    return (
      <div className="min-h-screen bg-[#FAF9FB] text-[#1A1C1D] flex flex-col justify-center px-6">
        <div className="mx-auto w-full max-w-sm rounded-2xl border border-[#C3C7CD]/80 bg-white p-6 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-1.5">
            <span className="font-mono text-xs text-[#565F6B]">
              Personal Assessment
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1A1C1D]">
              Mentor Admin Login
            </h1>
            <p className="text-sm text-[#43474D]">
              Enter your admin password to view mentee submissions.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setAuthError("");
              }}
              placeholder="Admin password"
              autoFocus
              className="w-full rounded-xl border border-[#C3C7CD] bg-[#FAF9FB] px-4 py-2.5 text-sm text-[#1A1C1D] focus:border-[#05243B] focus:bg-white focus:outline-none"
            />
            {authError && (
              <p className="text-xs text-rose-700">{authError}</p>
            )}
            <button
              type="submit"
              disabled={loading || !password.trim()}
              className="w-full rounded-xl bg-[#05243B] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1F3A52] disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Checking..." : "Unlock Admin Panel"}
            </button>
          </form>

          <div className="pt-2 border-t border-[#E3E2E4] text-center">
            <Link
              href="/"
              className="text-xs text-[#43474D] hover:text-[#1A1C1D]"
            >
              ← Back to Mentee Assessment
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9FB] text-[#1A1C1D] flex flex-col">
      {/* Top Pill Bar */}
      <header className="no-print sticky top-4 z-20 w-full max-w-6xl mx-auto px-6 pt-4">
        <div className="bg-white/90 backdrop-blur-md border border-[#C3C7CD]/80 rounded-full shadow-sm px-6 py-2.5 flex items-center justify-between gap-4">
          <span className="text-sm font-medium text-[#1A1C1D]">
            Personal Assessment · Mentor Admin
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fetchSubmissions(authedPass)}
              className="text-xs font-medium text-[#05243B] hover:underline cursor-pointer"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="text-xs font-medium text-rose-700 hover:underline cursor-pointer"
            >
              Lock
            </button>
            <Link
              href="/"
              className="text-xs font-medium text-[#43474D] hover:text-[#1A1C1D]"
            >
              ← Mentee View
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full max-w-6xl mx-auto px-6 py-8 space-y-6 flex-1">
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1A1C1D]">
              Mentee Submissions
            </h1>
            <p className="text-sm text-[#43474D]">
              Reports sent from mentees, stored in Supabase.
            </p>
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or Holland Code..."
            className="w-full sm:w-72 rounded-xl border border-[#C3C7CD] bg-white px-4 py-2 text-sm text-[#1A1C1D] placeholder:text-[#73777D] focus:border-[#05243B] focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[#C3C7CD]/80 bg-white p-8 text-sm text-[#565F6B]">
            Loading submissions…
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#C3C7CD]/80 bg-white p-8 text-sm text-[#565F6B]">
            No submissions found yet. When a mentee completes their report and clicks
            <strong> Send to Admin</strong>, it will appear here.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left list */}
            <aside className="no-print lg:col-span-4 rounded-2xl border border-[#C3C7CD]/80 bg-white divide-y divide-[#EFEDF0] overflow-hidden">
              {filtered.map((item) => {
                const isSelected = active?.id === item.id;
                const dateStr = new Date(item.created_at).toLocaleDateString(
                  "en-GB",
                  { day: "numeric", month: "short", year: "numeric" }
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected ? "bg-[#05243B]/5" : "hover:bg-[#FAF9FB]"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#1A1C1D]">
                        {item.mentee_name}
                      </div>
                      <div className="text-xs text-[#565F6B] mt-0.5">
                        {dateStr} · {item.completed_modules}/5 modules
                      </div>
                    </div>
                    {item.holland_code && (
                      <span className="font-mono text-xs rounded-full border border-teal-200 bg-teal-50 text-teal-800 px-2.5 py-0.5">
                        {item.holland_code}
                      </span>
                    )}
                  </button>
                );
              })}
            </aside>

            {/* Right detail */}
            {active && reportData && (
              <section className="lg:col-span-8 rounded-2xl border border-[#C3C7CD]/80 bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3E2E4] pb-5">
                  <div>
                    <div className="font-mono text-xs text-[#565F6B]">
                      {new Date(active.created_at).toLocaleString("en-GB")}
                    </div>
                    <h2 className="text-2xl font-semibold tracking-tight text-[#1A1C1D] mt-1">
                      {active.mentee_name}
                    </h2>
                    {(reportData.menteeProfile?.whatsapp ||
                      reportData.menteeProfile?.instagram) && (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#43474D] mt-1">
                        {reportData.menteeProfile?.whatsapp && (
                          <span>WhatsApp: {reportData.menteeProfile.whatsapp}</span>
                        )}
                        {reportData.menteeProfile?.instagram && (
                          <span>Instagram: {reportData.menteeProfile.instagram}</span>
                        )}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {active.holland_code && (
                        <span className="font-mono text-xs rounded-full border border-teal-200 bg-teal-50 text-teal-800 px-3 py-0.5">
                          Holland Code: {active.holland_code}
                        </span>
                      )}
                      <span className="font-mono text-xs rounded-full border border-[#E3E2E4] bg-[#FAF9FB] text-[#43474D] px-3 py-0.5">
                        {active.completed_modules} / 5 modules
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="no-print rounded-full border border-[#C3C7CD] bg-white px-4 py-2 text-xs font-medium text-[#1A1C1D] hover:bg-[#F4F3F5] cursor-pointer"
                  >
                    Print / Save PDF
                  </button>
                </div>

                {/* RIASEC Overview + Graph */}
                {reportData.riasecReport && (
                  <div className="rounded-xl border border-teal-200 bg-teal-50/30 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-teal-800">
                        RIASEC Overview &amp; Graph
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#05243B]">
                        Holland Code: {reportData.riasecReport.hollandCode}
                      </span>
                    </div>

                    <p className="text-sm text-[#1A1C1D] leading-relaxed">
                      {aiReport?.riasecOverview ||
                        `Their leading interest areas are ${reportData.riasecReport.topCategories
                          .map((c) => `${c.name} (${c.percentage}%)`)
                          .join(", ")}.`}
                    </p>

                    <div className="space-y-2.5 pt-1">
                      {reportData.riasecReport.categoryScores.map((cat) => (
                        <div key={cat.code} className="space-y-1">
                          <div className="flex items-baseline justify-between text-xs">
                            <span className="font-medium text-[#1A1C1D]">
                              {cat.code} · {cat.name}{" "}
                              <span className="text-[#565F6B] font-normal">
                                ({RIASEC_CATEGORIES[cat.code].shortDescription})
                              </span>
                            </span>
                            <span className="font-mono text-[#43474D]">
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
                )}

                {aiReport && (
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-3">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-indigo-800">
                      AI Mentor Synthesis
                    </div>
                    {aiReport.possibleStrengths?.length > 0 && (
                      <div className="text-sm">
                        <strong className="text-[#1A1C1D]">Possible Strengths:</strong>
                        <ul className="mt-1 space-y-1 text-[#43474D]">
                          {aiReport.possibleStrengths.map((s, i) => (
                            <li key={i}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {aiReport.mentorPrompts?.length > 0 && (
                      <div className="text-sm">
                        <strong className="text-[#1A1C1D]">Mentor Prompts:</strong>
                        <ul className="mt-1 space-y-1 text-[#43474D]">
                          {aiReport.mentorPrompts.map((p, i) => (
                            <li key={i}>• {p}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#E3E2E4] bg-[#FAF9FB] p-4 space-y-2">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-sky-800">
                      You Can
                    </div>
                    <ul className="space-y-1.5 text-sm text-[#1A1C1D]">
                      {(reportData.youCan ?? []).length > 0 ? (
                        reportData.youCan.map((item, i) => (
                          <li key={i} dir="auto">• {item}</li>
                        ))
                      ) : (
                        <li className="text-[#73777D] italic">Not completed</li>
                      )}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#E3E2E4] bg-[#FAF9FB] p-4 space-y-2">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-indigo-800">
                      You Care About
                    </div>
                    <ul className="space-y-1.5 text-sm text-[#1A1C1D]">
                      {(reportData.youCareAbout ?? []).length > 0 ? (
                        reportData.youCareAbout.map((item, i) => (
                          <li key={i} dir="auto">• {item}</li>
                        ))
                      ) : (
                        <li className="text-[#73777D] italic">Not completed</li>
                      )}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#E3E2E4] bg-[#FAF9FB] p-4 space-y-2">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-amber-800">
                      You Learn Best
                    </div>
                    <ul className="space-y-1.5 text-sm text-[#1A1C1D]">
                      {(reportData.youLearnBest ?? []).length > 0 ? (
                        reportData.youLearnBest.map((item, i) => (
                          <li key={i} dir="auto">• {item}</li>
                        ))
                      ) : (
                        <li className="text-[#73777D] italic">Not completed</li>
                      )}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#E3E2E4] bg-[#FAF9FB] p-4 space-y-2">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-rose-800">
                      You Are Heading To
                    </div>
                    <ul className="space-y-1.5 text-sm text-[#1A1C1D]">
                      {(reportData.youAreHeadingTo ?? []).length > 0 ? (
                        reportData.youAreHeadingTo.map((item, i) => (
                          <li key={i} dir="auto">• {item}</li>
                        ))
                      ) : (
                        <li className="text-[#73777D] italic">Not completed</li>
                      )}
                    </ul>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
