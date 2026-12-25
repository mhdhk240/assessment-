import { ASSESSMENT_QUESTIONS } from "@/data/questions";
import {
  AnswersMap,
  AssessmentDomain,
  AssessmentQuestion,
  AssessmentReport,
  AssessmentSession,
  QuestionOption,
  SuggestedPriority,
} from "@/types/assessment";

const DOMAIN_LABELS: Record<AssessmentDomain, string> = {
  clarity: "Clarity & Direction",
  consistency: "Consistency & Routines",
  learning: "Learning & Self-Awareness",
  communication: "Communication & Feedback",
  confidence: "Confidence & Decisions",
  direction: "Interests & Motivation",
  barriers: "Current Barriers",
};

export function generateReferenceId(): string {
  const year = new Date().getFullYear();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `PA-${year}-${code}`;
}

function getSelectedOptions(
  question: AssessmentQuestion,
  answer: AnswersMap[string]
): QuestionOption[] {
  if (!answer || answer === "SKIPPED") return [];
  const values = Array.isArray(answer) ? answer : [answer];
  return question.options.filter((opt) => values.includes(opt.value));
}

function average(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return nums.reduce((sum, n) => sum + n, 0) / nums.length;
}

/**
 * Generates a transparent, rule-based report from the user's answers.
 * Clearly separates reported facts from cautious interpretations and never
 * invents details unsupported by the responses.
 */
export function generateAssessmentReport(
  session: AssessmentSession
): AssessmentReport {
  const { answers } = session;
  const totalQuestions = ASSESSMENT_QUESTIONS.length;

  let answeredCount = 0;
  let skippedCount = 0;

  const domainLevels: Record<AssessmentDomain, number[]> = {
    clarity: [],
    consistency: [],
    learning: [],
    communication: [],
    confidence: [],
    direction: [],
    barriers: [],
  };

  const strengthTags: string[] = [];
  const developmentTags: string[] = [];
  const interestTags: string[] = [];
  const barrierTags: string[] = [];
  const positionFacts: string[] = [];

  for (const question of ASSESSMENT_QUESTIONS) {
    const raw = answers[question.id];
    if (!raw || raw === "SKIPPED" || (Array.isArray(raw) && raw.length === 0)) {
      skippedCount++;
      continue;
    }

    answeredCount++;
    const selected = getSelectedOptions(question, raw);

    for (const opt of selected) {
      const sig = opt.signal;
      if (!sig) continue;

      if (
        question.id === "q1_doing_now" ||
        question.id === "q2_life_feeling" ||
        question.id === "q3_next_year" ||
        question.id === "q4_resources"
      ) {
        positionFacts.push(opt.label);
      }

      if (typeof sig.level === "number") {
        domainLevels[question.domain].push(sig.level);
        if (sig.level === 3 && sig.tag) {
          strengthTags.push(sig.tag);
        } else if (sig.level === 1 && sig.tag) {
          developmentTags.push(sig.tag);
        }
      }

      if (sig.interest) {
        interestTags.push(sig.interest);
      }

      if (sig.barrier) {
        barrierTags.push(sig.barrier);
      }
    }
  }

  // Deduplicate while preserving order
  const unique = (items: string[]) => Array.from(new Set(items));
  const uniqueStrengths = unique(strengthTags);
  const uniqueDevelopment = unique(developmentTags);
  const uniqueInterests = unique(interestTags);
  const uniqueBarriers = unique(barrierTags);

  // Domain averages for transparent interpretation
  const scoredDomains: { domain: AssessmentDomain; avg: number }[] = [];
  (Object.keys(domainLevels) as AssessmentDomain[]).forEach((domain) => {
    if (domain === "direction" || domain === "barriers") return;
    const avg = average(domainLevels[domain]);
    if (avg !== null) {
      scoredDomains.push({ domain, avg });
    }
  });

  const sortedLowFirst = [...scoredDomains].sort((a, b) => a.avg - b.avg);
  const sortedHighFirst = [...scoredDomains].sort((a, b) => b.avg - a.avg);

  // 1. My Current Position
  const currentPositionFacts =
    positionFacts.length > 0
      ? positionFacts.map((f) => `You shared: “${f}.”`)
      : ["The opening questions about your current situation were skipped."];

  const currentPositionInterpretations: string[] = [];
  if (answeredCount < 3) {
    currentPositionInterpretations.push(
      "There is not enough information yet to describe a clear pattern because most questions were skipped."
    );
  } else {
    const overallAvg = average(scoredDomains.map((d) => d.avg));
    if (overallAvg !== null) {
      if (overallAvg >= 2.5) {
        currentPositionInterpretations.push(
          "Across the answered questions, your responses suggest a relatively steady foundation to build on."
        );
      } else if (overallAvg >= 1.8) {
        currentPositionInterpretations.push(
          "Your responses suggest a mixed picture: some steady foundations alongside a few areas that may benefit from clearer focus."
        );
      } else {
        currentPositionInterpretations.push(
          "Your responses suggest you may be in an earlier or more unsettled phase where clarity and small, manageable steps matter most."
        );
      }
    }
    if (skippedCount > 0) {
      currentPositionInterpretations.push(
        `${skippedCount} question${skippedCount === 1 ? " was" : "s were"} skipped, so this overview reflects only the responses you chose to share.`
      );
    }
  }

  // 2. Possible Strengths
  const strengthFacts =
    uniqueStrengths.length > 0
      ? uniqueStrengths
      : sortedHighFirst.length > 0 && sortedHighFirst[0].avg >= 2
        ? [
            `Your responses were relatively steadier in ${DOMAIN_LABELS[sortedHighFirst[0].domain]}.`,
          ]
        : ["No high-confidence strength indicators were selected in this session."];

  const strengthInterpretations =
    uniqueStrengths.length > 0
      ? [
          "These responses suggest habits or mindsets you may already be able to rely on when working toward new goals.",
        ]
      : [
          "If you skipped questions or selected emerging options, it simply means these areas may be worth exploring through conversation rather than assuming a weakness.",
        ];

  // 3. Development Areas
  const devFacts: string[] = [...uniqueDevelopment];
  for (const item of sortedLowFirst) {
    if (item.avg < 2.2) {
      devFacts.push(
        `${DOMAIN_LABELS[item.domain]} had lower relative readiness in the answers you provided.`
      );
    }
  }
  const uniqueDevFacts = unique(devFacts);

  const developmentInterpretations =
    uniqueDevFacts.length > 0
      ? [
          "These areas are not fixed traits. They simply appear as candidates where additional clarity, practice, or support could make a difference.",
        ]
      : answeredCount > 0
        ? [
            "No single area stood out as strongly constrained in your answers. Deeper reflection with a mentor may help surface subtler growth edges.",
          ]
        : ["Complete more questions to surface potential development areas."];

  // 4. Interests and Direction
  const interestFacts =
    uniqueInterests.length > 0
      ? uniqueInterests
      : ["No specific interest, learning preference, or motivation options were selected."];

  const interestInterpretations =
    uniqueInterests.length > 0
      ? [
          "Together, these selections point toward the themes, learning approach, and support style that may feel most natural right now.",
        ]
      : [
          "Leaving these open may mean you are still narrowing down what feels most engaging or relevant.",
        ];

  // 5. Possible Barriers
  const barrierFacts =
    uniqueBarriers.length > 0
      ? uniqueBarriers
      : ["No specific barriers were selected in your answers."];

  const barrierInterpretations =
    uniqueBarriers.length > 0
      ? [
          "Some challenges reflect limited time, resources, or responsibilities (lack of opportunity or access) rather than a lack of ability. Naming them early helps keep next steps realistic.",
        ]
      : answeredCount > 0
        ? [
            "Your answers did not highlight major friction points, though subtle challenges can still appear once new commitments begin.",
          ]
        : ["There is not enough information yet to identify main challenges."];

  // 6. Suggested Priorities (up to 3)
  const suggestedPriorities: SuggestedPriority[] = [];
  const lowDomains = sortedLowFirst.filter((d) => d.avg < 2.4).slice(0, 2);

  const domainExplorations: Record<AssessmentDomain, string> = {
    clarity:
      "Spend time naming one realistic focus for the next few months before adding multiple goals.",
    consistency:
      "Look at how routines, energy, and small repeatable steps can make follow-through easier.",
    learning:
      "Notice how you naturally reflect and learn so future growth matches your preferred style.",
    communication:
      "Consider where clearer expression, boundaries, or feedback conversations would help most.",
    confidence:
      "Explore how you handle uncertainty and setbacks, and identify one low-risk way to build trust in your decisions.",
    direction:
      "Clarify which interests feel most meaningful to test first.",
    barriers:
      "Identify which current challenge feels easiest to reduce first.",
  };

  for (const item of lowDomains) {
    suggestedPriorities.push({
      title: DOMAIN_LABELS[item.domain],
      reason: `Based on your answers, this area showed more room for support or clarity than other domains.`,
      nextExploration: domainExplorations[item.domain],
    });
  }

  if (suggestedPriorities.length < 3 && uniqueBarriers.length > 0) {
    suggestedPriorities.push({
      title: "Address a key friction point",
      reason: `You noted: “${uniqueBarriers[0]}.”`,
      nextExploration:
        "Discuss what currently triggers this challenge and one small adjustment that could reduce it.",
    });
  }

  if (suggestedPriorities.length < 3 && uniqueInterests.length > 0) {
    suggestedPriorities.push({
      title: "Explore your stated direction",
      reason: `You expressed interest in: ${uniqueInterests.slice(0, 2).join(" and ")}.`,
      nextExploration:
        "Talk through what a small, low-pressure first step in this direction could look like.",
    });
  }

  const finalPriorities = suggestedPriorities.slice(0, 3);

  return {
    referenceId: session.referenceId,
    completedAt: session.completedAt ?? new Date().toISOString(),
    totalQuestions,
    answeredCount,
    skippedCount,
    currentPosition: {
      title: "My Current Position",
      reportedFacts: currentPositionFacts,
      interpretations: currentPositionInterpretations,
    },
    possibleStrengths: {
      title: "Possible Strengths",
      reportedFacts: strengthFacts,
      interpretations: strengthInterpretations,
    },
    developmentAreas: {
      title: "Areas to Improve",
      reportedFacts:
        uniqueDevFacts.length > 0
          ? uniqueDevFacts
          : ["No strongly constrained areas to improve were indicated."],
      interpretations: developmentInterpretations,
    },
    interestsAndDirection: {
      title: "Interests and Direction",
      reportedFacts: interestFacts,
      interpretations: interestInterpretations,
    },
    possibleBarriers: {
      title: "Main Challenges",
      reportedFacts: barrierFacts,
      interpretations: barrierInterpretations,
    },
    suggestedPriorities: finalPriorities,
    transparencyNote:
      "This report is based solely on your answers. Self-reported answers are not proof of real ability, and limited time, resources, or support reflect access/opportunity limits rather than lack of ability or effort. Future outcomes are never guaranteed—use this as a starting point for mentor conversation.",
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

export function formatAnswersAsText(
  session: AssessmentSession,
  report: AssessmentReport
): string {
  const lines: string[] = [];

  lines.push("PERSONAL ASSESSMENT — RESPONSES & SUMMARY");
  lines.push(`Reference ID: ${report.referenceId}`);
  lines.push(`Completed: ${formatDate(report.completedAt)}`);
  lines.push(
    `Answered: ${report.answeredCount} of ${report.totalQuestions} (${report.skippedCount} skipped)`
  );
  lines.push("");
  lines.push("============================================================");
  lines.push("QUESTION-BY-QUESTION ANSWERS");
  lines.push("============================================================");
  lines.push("");

  ASSESSMENT_QUESTIONS.forEach((question, index) => {
    const raw = session.answers[question.id];
    lines.push(`${index + 1}. [${question.domainLabel}] ${question.prompt}`);
    if (!raw || raw === "SKIPPED" || (Array.isArray(raw) && raw.length === 0)) {
      lines.push("   Answer: [Skipped]");
    } else {
      const selected = getSelectedOptions(question, raw);
      if (selected.length === 1) {
        lines.push(`   Answer: ${selected[0].label}`);
      } else {
        lines.push("   Answers:");
        selected.forEach((opt) => lines.push(`     - ${opt.label}`));
      }
    }
    lines.push("");
  });

  lines.push("============================================================");
  lines.push("INITIAL RULE-BASED REPORT SUMMARY");
  lines.push("============================================================");
  lines.push("");

  const sections = [
    report.currentPosition,
    report.possibleStrengths,
    report.developmentAreas,
    report.interestsAndDirection,
    report.possibleBarriers,
  ];

  sections.forEach((section) => {
    lines.push(section.title.toUpperCase());
    lines.push("  Reported:");
    section.reportedFacts.forEach((f) => lines.push(`    - ${f}`));
    lines.push("  Possible interpretation:");
    section.interpretations.forEach((i) => lines.push(`    - ${i}`));
    lines.push("");
  });

  if (report.suggestedPriorities.length > 0) {
    lines.push("SUGGESTED PRIORITIES");
    report.suggestedPriorities.forEach((p, idx) => {
      lines.push(`  ${idx + 1}. ${p.title}`);
      lines.push(`     Reason: ${p.reason}`);
      lines.push(`     Explore: ${p.nextExploration}`);
    });
    lines.push("");
  }

  lines.push("NOTE:");
  lines.push(report.transparencyNote);

  return lines.join("\n");
}

export function formatAnswersAsJson(
  session: AssessmentSession,
  report: AssessmentReport
): string {
  const payload = {
    referenceId: report.referenceId,
    startedAt: session.startedAt,
    completedAt: report.completedAt,
    summary: {
      totalQuestions: report.totalQuestions,
      answeredCount: report.answeredCount,
      skippedCount: report.skippedCount,
    },
    responses: ASSESSMENT_QUESTIONS.map((q, index) => {
      const raw = session.answers[q.id];
      const skipped =
        !raw || raw === "SKIPPED" || (Array.isArray(raw) && raw.length === 0);
      const selected = skipped ? [] : getSelectedOptions(q, raw);
      return {
        number: index + 1,
        id: q.id,
        domain: q.domainLabel,
        question: q.prompt,
        skipped,
        selectedAnswers: selected.map((o) => ({ value: o.value, label: o.label })),
      };
    }),
    report: {
      currentPosition: report.currentPosition,
      possibleStrengths: report.possibleStrengths,
      developmentAreas: report.developmentAreas,
      interestsAndDirection: report.interestsAndDirection,
      possibleBarriers: report.possibleBarriers,
      suggestedPriorities: report.suggestedPriorities,
      transparencyNote: report.transparencyNote,
    },
  };

  return JSON.stringify(payload, null, 2);
}
