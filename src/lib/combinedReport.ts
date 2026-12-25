import { DREAMS_QUESTIONS } from "@/data/dreams";
import { LEARNING_QUESTIONS } from "@/data/learning";
import { SKILLS_QUESTIONS } from "@/data/skills";
import { VALUES_QUESTIONS } from "@/data/values";
import { formatSingleModuleAnswer } from "@/components/SkillsReportScreen";
import { calculateRiasecReport } from "@/lib/riasec";
import { RiasecReport, RiasecSession } from "@/types/riasec";
import { SkillsQuestion, SkillsSession } from "@/types/skills";

export interface CombinedReportData {
  generatedAt: string;
  riasecReport: RiasecReport | null;
  completedCount: number;
  /** In their own words, with no score or personality label: */
  youCan: string[];
  youCareAbout: string[];
  youLearnBest: string[];
  youAreHeadingTo: string[];
  /** Unclear / skipped / "Not sure yet" items (never guessed) */
  unclearAreas: string[];
  areasToExplore: string[];
}

function collectModuleLines(
  questions: SkillsQuestion[],
  session: SkillsSession | null
): string[] {
  if (!session) return [];
  const lines: string[] = [];
  for (const q of questions) {
    const ans = session.answers[q.id];
    const formatted = formatSingleModuleAnswer(q, ans);
    if (formatted !== "Skipped" && formatted !== "Not sure yet") {
      lines.push(`${q.prompt} → ${formatted}`);
    }
  }
  return lines;
}

function collectUnclear(
  moduleName: string,
  questions: SkillsQuestion[],
  session: SkillsSession | null
): string[] {
  if (!session) return [`${moduleName}: Not completed yet.`];
  const items: string[] = [];
  for (const q of questions) {
    const ans = session.answers[q.id];
    if (!ans || ans.skipped) {
      items.push(`${moduleName} Q${q.number}: Skipped`);
    } else if (ans.notSure) {
      items.push(`${moduleName} Q${q.number}: “Not sure yet” (${q.prompt})`);
    }
  }
  return items;
}

export function buildCombinedReport(params: {
  riasec: RiasecSession | null;
  skills: SkillsSession | null;
  values: SkillsSession | null;
  learning: SkillsSession | null;
  dreams: SkillsSession | null;
}): CombinedReportData {
  const { riasec, skills, values, learning, dreams } = params;

  const riasecReport = riasec ? calculateRiasecReport(riasec) : null;
  const completedCount = [
    riasec?.completedAt,
    skills?.completedAt,
    values?.completedAt,
    learning?.completedAt,
    dreams?.completedAt,
  ].filter(Boolean).length;

  const youCan = collectModuleLines(SKILLS_QUESTIONS, skills);
  const youCareAbout = collectModuleLines(VALUES_QUESTIONS, values);
  const youLearnBest = collectModuleLines(LEARNING_QUESTIONS, learning);
  const youAreHeadingTo = collectModuleLines(DREAMS_QUESTIONS, dreams);

  const unclearAreas = [
    ...(riasecReport
      ? riasecReport.answeredCount < 42
        ? [`RIASEC: ${42 - riasecReport.answeredCount} items unanswered.`]
        : []
      : ["RIASEC: Not completed yet."]),
    ...collectUnclear("Session 2 (What you can do)", SKILLS_QUESTIONS, skills),
    ...collectUnclear("Session 3 (What matters to you)", VALUES_QUESTIONS, values),
    ...collectUnclear("Session 4 (How you learn)", LEARNING_QUESTIONS, learning),
    ...collectUnclear("Session 5 (Where you want to go)", DREAMS_QUESTIONS, dreams),
  ];

  const areasToExplore: string[] = [];
  if (youCan.length > 0) {
    areasToExplore.push(
      "Talk through the examples they shared in Session 2 and the two skills they want to improve."
    );
  }
  if (youLearnBest.length > 0) {
    areasToExplore.push(
      "Match next learning steps to their freshest time of day, daily time budget, and focus blockers."
    );
  }
  if (youAreHeadingTo.length > 0) {
    areasToExplore.push(
      "Check in on the small step they chose for this week and what support would help with their current obstacle."
    );
  }

  return {
    generatedAt: new Date().toISOString(),
    riasecReport,
    completedCount,
    youCan,
    youCareAbout,
    youLearnBest,
    youAreHeadingTo,
    unclearAreas,
    areasToExplore,
  };
}

export function formatCombinedReportAsText(data: CombinedReportData): string {
  const lines: string[] = [];
  lines.push("MENTOR ASSESSMENT REPORT (IN THEIR OWN WORDS)");
  lines.push(`Generated: ${new Date(data.generatedAt).toLocaleString("en-GB")}`);
  lines.push(`Completed Modules: ${data.completedCount} of 5`);
  lines.push("");

  const pushBlock = (title: string, items: string[], empty: string) => {
    lines.push("============================================================");
    lines.push(title.toUpperCase());
    lines.push("============================================================");
    if (items.length === 0) {
      lines.push(`  - ${empty}`);
    } else {
      items.forEach((item) => lines.push(`  - ${item}`));
    }
    lines.push("");
  };

  pushBlock("You can (skills & examples)", data.youCan, "Session 2 not completed yet.");
  pushBlock("You care about (top value & choices)", data.youCareAbout, "Session 3 not completed yet.");
  pushBlock("You learn best (method, time & blockers)", data.youLearnBest, "Session 4 not completed yet.");
  pushBlock("You are heading to (dream, obstacle & this week's step)", data.youAreHeadingTo, "Session 5 not completed yet.");
  pushBlock("Unclear or incomplete areas (do not guess)", data.unclearAreas, "All 5 modules answered.");

  return lines.join("\n");
}
