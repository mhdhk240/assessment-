import { DREAMS_QUESTIONS } from "@/data/dreams";
import { LEARNING_QUESTIONS } from "@/data/learning";
import { SKILLS_QUESTIONS } from "@/data/skills";
import { VALUES_QUESTIONS } from "@/data/values";
import { formatSingleModuleAnswer } from "@/components/SkillsReportScreen";
import { calculateRiasecReport } from "@/lib/riasec";
import { RiasecReport, RiasecSession } from "@/types/riasec";
import { SkillsAnswer, SkillsQuestion, SkillsSession } from "@/types/skills";

export interface CombinedReportData {
  generatedAt: string;
  riasecReport: RiasecReport | null;
  completedCount: number;
  /** Natural sentences in their own words, with no score or personality label: */
  youCan: string[];
  youCareAbout: string[];
  youLearnBest: string[];
  youAreHeadingTo: string[];
  /** Unclear / skipped / "Not sure yet" items (never guessed) */
  unclearAreas: string[];
  areasToExplore: string[];
}

function joinList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function toSentence(q: SkillsQuestion, ans?: SkillsAnswer): string | null {
  if (!ans || ans.skipped || ans.notSure) return null;
  const raw = formatSingleModuleAnswer(q, ans);
  if (!raw || raw === "Skipped" || raw === "Not sure yet") return null;

  switch (q.id) {
    // Session 2: Background, Skills & Past Experience
    case "skills_0_role_stage": {
      const items = [...(ans.selected ?? [])];
      if (ans.otherText?.trim()) items.push(ans.otherText.trim());
      return items.length > 0
        ? `Right now they are mainly focused on ${joinList(items)}.`
        : null;
    }
    case "skills_0b_age_group":
      return `Their age group is ${raw}.`;
    case "skills_1_asked_help": {
      const items = [...(ans.selected ?? [])];
      if (ans.otherText?.trim()) items.push(ans.otherText.trim());
      if (items.length === 0) return null;
      if (items.length === 1 && items[0] === "Nothing yet") {
        return "People have not asked them for help with specific tasks yet.";
      }
      return `People often ask them for help with ${joinList(items)}.`;
    }
    case "skills_2_helped_someone":
      return `When asked about helping someone, they wrote: “${raw}”`;
    case "skills_3_made_finished":
      return `Something they made or finished: “${raw}”`;
    case "skills_3b_lesson":
      return `A past attempt and lesson learned: “${raw}”`;
    case "skills_4_levels": {
      const entries = Object.entries(ans.levels ?? {});
      if (entries.length === 0) return null;
      const strong = entries
        .filter(([, v]) => v === "Good" || v === "I can help others")
        .map(([k, v]) => `${k} (${v})`);
      const growing = entries
        .filter(([, v]) => v === "A little" || v === "Not yet")
        .map(([k, v]) => `${k} (${v})`);
      const parts: string[] = [];
      if (strong.length > 0) parts.push(`They feel confident in ${joinList(strong)}`);
      if (growing.length > 0) parts.push(`still building ${joinList(growing)}`);
      return `${parts.join(", and ")}.`;
    }
    case "skills_5_improve_two": {
      const items = [...(ans.selected ?? [])];
      if (ans.otherText?.trim()) items.push(ans.otherText.trim());
      return items.length > 0
        ? `The skills they most want to improve are ${joinList(items)}.`
        : null;
    }
    case "skills_6_first_step":
      return `When given a task they have never done, their first step is: ${raw}.`;
    case "skills_6b_setback":
      return `When something goes wrong or they get tough feedback, they usually ${raw.toLowerCase()}.`;
    case "skills_7_learned_recently":
      return `Something they learned recently: “${raw}”`;

    // Session 3: What matters to you
    case "values_1_top3_keep1": {
      const items = [...(ans.selected ?? [])];
      if (ans.otherText?.trim()) items.push(ans.otherText.trim());
      if (items.length === 0) return null;
      return ans.keepOne
        ? `Their top values are ${joinList(items)}, and the one they would keep is ${ans.keepOne}.`
        : `Their top values are ${joinList(items)}.`;
    }
    case "values_2_this_or_that": {
      const picks = Object.values(ans.pairs ?? {});
      return picks.length > 0
        ? `In trade-off choices, they leaned toward: ${joinList(picks)}.`
        : null;
    }
    case "values_3_hard_choice":
      return `When making a hard choice, what helped them decide was ${raw}.`;
    case "values_4_look_up_to":
      return `Someone who inspires them: “${raw}”`;
    case "values_5_never_give_up":
      return `Even for success, they shared: “${raw}”`;
    case "values_6_day_well_spent":
      return `A day feels well spent to them: “${raw}”`;

    // Session 4: How you learn
    case "learning_1_new_thing": {
      const items = [...(ans.selected ?? [])];
      if (ans.otherText?.trim()) items.push(ans.otherText.trim());
      return items.length > 0
        ? `They prefer to learn new things by ${joinList(items)}.`
        : null;
    }
    case "learning_2_hard_topic": {
      const items = [...(ans.selected ?? [])];
      if (ans.otherText?.trim()) items.push(ans.otherText.trim());
      return items.length > 0
        ? `When something is hard to understand, ${joinList(items)} help them most.`
        : null;
    }
    case "learning_3_who_with":
      return `They learn best with: ${raw}.`;
    case "learning_4_breaks_focus": {
      const items = [...(ans.selected ?? [])];
      if (ans.otherText?.trim()) items.push(ans.otherText.trim());
      return items.length > 0
        ? `Things that break their focus include ${joinList(items)}.`
        : null;
    }
    case "learning_5_forgot_time":
      return `They forgot the time when: “${raw}”`;
    case "learning_6_mind_freshest":
      return `Their mind is freshest during the ${raw}.`;
    case "learning_6b_routine":
      return `Their daily routine and sleep usually feel ${raw.toLowerCase()}.`;
    case "learning_7_daily_time":
      return `They can give about ${raw} each day for learning.`;

    // Session 5: Where you want to go
    case "dreams_1_five_years":
      return `On a good day five years from now: “${raw}”`;
    case "dreams_1b_success":
      return `What success means to them: “${raw}”`;
    case "dreams_2_why_that_life": {
      const items = [...(ans.selected ?? [])];
      if (ans.otherText?.trim()) items.push(ans.otherText.trim());
      return items.length > 0
        ? `They want that life because of ${joinList(items)}.`
        : null;
    }
    case "dreams_3_how_clear":
      return `Right now, their dream feels ${raw.toLowerCase()}.`;
    case "dreams_4_stopping_now":
      return `What feels like it is stopping them right now is ${raw.toLowerCase()}.`;
    case "dreams_4b_resources": {
      const items = [...(ans.selected ?? [])];
      if (ans.otherText?.trim()) items.push(ans.otherText.trim());
      return items.length > 0
        ? `Resources they have right now: ${joinList(items)}.`
        : null;
    }
    case "dreams_5_try_this_year":
      return `Something they want to try this year: “${raw}”`;
    case "dreams_6_small_step":
      return `Their small step for this week: “${raw}”`;

    default:
      return raw;
  }
}

function collectModuleSentences(
  questions: SkillsQuestion[],
  session: SkillsSession | null
): string[] {
  if (!session) return [];
  const lines: string[] = [];
  for (const q of questions) {
    const sentence = toSentence(q, session.answers[q.id]);
    if (sentence) lines.push(sentence);
  }
  return lines;
}

function collectUnclear(
  moduleName: string,
  questions: SkillsQuestion[],
  session: SkillsSession | null
): string[] {
  if (!session) return [`${moduleName} has not been completed yet.`];
  const items: string[] = [];
  for (const q of questions) {
    const ans = session.answers[q.id];
    if (!ans || ans.skipped) {
      items.push(`${moduleName} (Question ${q.number}) was skipped.`);
    } else if (ans.notSure) {
      items.push(`${moduleName} (Question ${q.number}) was marked “Not sure yet”.`);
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

  const youCan = collectModuleSentences(SKILLS_QUESTIONS, skills);
  const youCareAbout = collectModuleSentences(VALUES_QUESTIONS, values);
  const youLearnBest = collectModuleSentences(LEARNING_QUESTIONS, learning);
  const youAreHeadingTo = collectModuleSentences(DREAMS_QUESTIONS, dreams);

  const unclearAreas = [
    ...(riasecReport
      ? riasecReport.answeredCount < 42
        ? [`RIASEC has ${42 - riasecReport.answeredCount} unanswered items.`]
        : []
      : ["RIASEC has not been completed yet."]),
    ...collectUnclear("Session 2 (What you can do)", SKILLS_QUESTIONS, skills),
    ...collectUnclear("Session 3 (What matters to you)", VALUES_QUESTIONS, values),
    ...collectUnclear("Session 4 (How you learn)", LEARNING_QUESTIONS, learning),
    ...collectUnclear("Session 5 (Where you want to go)", DREAMS_QUESTIONS, dreams),
  ];

  const areasToExplore: string[] = [];
  if (youCan.length > 0) {
    areasToExplore.push(
      "Talk through the real examples they shared in Session 2 and the two skills they want to improve."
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
  lines.push("PERSONAL DISCOVERY REPORT (IN THEIR OWN WORDS)");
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
  if (data.riasecReport) {
    pushBlock(
      `RIASEC Career Interests (Holland Code: ${data.riasecReport.hollandCode})`,
      data.riasecReport.categoryScores.map(
        (c) => `${c.code} (${c.name}): ${c.score}/${c.maxScore} (${c.percentage}%)`
      ),
      "RIASEC not completed yet."
    );
  }
  pushBlock("Unclear or incomplete areas (do not guess)", data.unclearAreas, "All 5 modules answered.");

  return lines.join("\n");
}
