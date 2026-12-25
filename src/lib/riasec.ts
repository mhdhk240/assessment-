import {
  RIASEC_CATEGORIES,
  RIASEC_ITEMS,
  RIASEC_ORDER,
} from "@/data/riasec";
import {
  RiasecAnswersMap,
  RiasecCategoryCode,
  RiasecCategoryScore,
  RiasecReport,
  RiasecSession,
  RiasecTieGroup,
} from "@/types/riasec";

export function generateRiasecReferenceId(): string {
  const year = new Date().getFullYear();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `RC-${year}-${code}`;
}

/**
 * Standard 42-item Yes/No RIASEC scoring:
 * Yes = 1 point, No = 0 points. Each of the 6 categories has 7 items (max 7 points).
 */
export function calculateRiasecReport(session: RiasecSession): RiasecReport {
  const totals: Record<RiasecCategoryCode, number> = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0,
  };
  const answeredPerCat: Record<RiasecCategoryCode, number> = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0,
  };
  const itemsPerCat: Record<RiasecCategoryCode, number> = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0,
  };

  let totalAnswered = 0;
  const yesNumbers: number[] = [];

  for (const item of RIASEC_ITEMS) {
    itemsPerCat[item.category] += 1;
    const rating = session.answers[item.id];
    if (rating === "yes" || rating === "no") {
      answeredPerCat[item.category] += 1;
      totalAnswered += 1;
      if (rating === "yes") {
        totals[item.category] += 1;
        yesNumbers.push(item.number);
      }
    }
  }

  const categoryScores: RiasecCategoryScore[] = RIASEC_ORDER.map((code) => {
    const totalItems = itemsPerCat[code];
    const maxScore = totalItems;
    const score = totals[code];
    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    return {
      code,
      name: RIASEC_CATEGORIES[code].name,
      score,
      maxScore,
      percentage,
      answeredCount: answeredPerCat[code],
      totalItems,
    };
  });

  const ranked = [...categoryScores].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return RIASEC_ORDER.indexOf(a.code) - RIASEC_ORDER.indexOf(b.code);
  });

  const topCategories = ranked.slice(0, 3);
  const hollandCode = topCategories.map((c) => c.code).join("");

  const scoreGroups = new Map<number, RiasecCategoryCode[]>();
  for (const entry of ranked) {
    const list = scoreGroups.get(entry.score) ?? [];
    list.push(entry.code);
    scoreGroups.set(entry.score, list);
  }

  const tieGroups: RiasecTieGroup[] = [];
  let currentRank = 1;
  for (const [score, codes] of scoreGroups.entries()) {
    if (codes.length > 1) {
      tieGroups.push({ rank: currentRank, score, codes });
    }
    currentRank += codes.length;
  }

  const thirdScore = topCategories[2]?.score ?? 0;
  const tiedAtOrAboveThird = ranked.filter((c) => c.score >= thirdScore);
  const hasTiesInTopThree =
    tieGroups.some((g) => g.rank <= 3) || tiedAtOrAboveThird.length > 3;

  let tieNote: string | null = null;
  if (hasTiesInTopThree) {
    const relevantTies = tieGroups
      .filter((g) => g.rank <= 3)
      .map(
        (g) =>
          `Rank #${g.rank} (${g.score}/${topCategories[0]?.maxScore ?? 7}): ${g.codes
            .map((c) => `${c} (${RIASEC_CATEGORIES[c].name})`)
            .join(", ")}`
      );
    tieNote = `Ties occurred in your top three positions (${relevantTies.join(
      "; "
    )}). For display, ${hollandCode} lists tied letters in standard R-I-A-S-E-C order, and all tied categories should be considered equally.`;
  }

  return {
    referenceId: session.referenceId,
    completedAt: session.completedAt ?? new Date().toISOString(),
    totalItems: RIASEC_ITEMS.length,
    answeredCount: totalAnswered,
    yesNumbers,
    categoryScores: ranked,
    hollandCode,
    topCategories,
    hasTiesInTopThree,
    tieNote,
    tieGroups,
    scoringNote:
      "Each 'Yes' answer adds 1 point to its RIASEC category (7 questions per category, 42 questions total). Your top three categories form your Holland Code.",
    scopeNote:
      "This is an interest assessment, not a psychological diagnosis or a guarantee of career suitability.",
  };
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function ratingLabel(answers: RiasecAnswersMap, itemId: string): string {
  const val = answers[itemId];
  if (val === "yes") return "Yes";
  if (val === "no") return "No";
  return "Unanswered";
}

export function formatRiasecAsText(
  session: RiasecSession,
  report: RiasecReport
): string {
  const lines: string[] = [];
  lines.push("RIASEC CAREER INTEREST ASSESSMENT — RESULTS");
  lines.push(`Reference ID: ${report.referenceId}`);
  lines.push(`Completed: ${formatDate(report.completedAt)}`);
  lines.push(`Answered: ${report.answeredCount} of ${report.totalItems}`);
  lines.push(`Holland Code: ${report.hollandCode}`);
  lines.push(
    `Yes Numbers: ${report.yesNumbers.length > 0 ? report.yesNumbers.join(", ") : "None"}`
  );
  if (report.tieNote) {
    lines.push(`Tie Note: ${report.tieNote}`);
  }
  lines.push("");
  lines.push("============================================================");
  lines.push("CATEGORY SCORES (OUT OF 7)");
  lines.push("============================================================");
  for (const cat of report.categoryScores) {
    lines.push(
      `  ${cat.code} — ${cat.name}: ${cat.score}/${cat.maxScore} (${cat.percentage}%)`
    );
  }
  lines.push("");
  lines.push("============================================================");
  lines.push("TOP THREE PERSONALITY TYPES");
  lines.push("============================================================");
  for (const cat of report.topCategories) {
    const info = RIASEC_CATEGORIES[cat.code];
    lines.push(`  ${cat.code} — ${info.name} (${info.shortDescription})`);
    lines.push(`  ${info.detailedDescription}`);
    lines.push("");
  }
  lines.push("============================================================");
  lines.push("QUESTION-BY-QUESTION ANSWERS");
  lines.push("============================================================");
  RIASEC_ITEMS.forEach((item) => {
    lines.push(
      `${item.number}. [${item.category}] ${item.statement} -> ${ratingLabel(
        session.answers,
        item.id
      )}`
    );
  });
  lines.push("");
  lines.push("NOTES:");
  lines.push(report.scoringNote);
  lines.push(report.scopeNote);
  return lines.join("\n");
}

export function formatRiasecAsJson(
  session: RiasecSession,
  report: RiasecReport
): string {
  return JSON.stringify(
    {
      referenceId: report.referenceId,
      startedAt: session.startedAt,
      completedAt: report.completedAt,
      hollandCode: report.hollandCode,
      yesNumbers: report.yesNumbers,
      hasTiesInTopThree: report.hasTiesInTopThree,
      tieNote: report.tieNote,
      categoryScores: report.categoryScores,
      responses: RIASEC_ITEMS.map((item) => ({
        number: item.number,
        id: item.id,
        category: item.category,
        statement: item.statement,
        answer: session.answers[item.id] ?? null,
      })),
      scoringNote: report.scoringNote,
      scopeNote: report.scopeNote,
    },
    null,
    2
  );
}
