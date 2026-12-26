import { calculateRiasecReport } from "@/lib/riasec";
import { RiasecCategoryCode, RiasecSession } from "@/types/riasec";
import { SkillsQuestion, SkillsSession } from "@/types/skills";

export interface MenteeContext {
  topRiasec: RiasecCategoryCode[];
  askedHelpItems: string[];
  helpedSomeoneSnippet: string | null;
  madeFinishedSnippet: string | null;
  recentLearnSnippet: string | null;
  skillsToImprove: string[];
  keptValue: string | null;
  valuesIndependence: boolean;
  valuesHelping: boolean;
  valuesLearning: boolean;
  learningMethods: string[];
  learningSocialPreference: string | null;
  forgotTimeSnippet: string | null;
}

const EMPTY_CONTEXT: MenteeContext = {
  topRiasec: [],
  askedHelpItems: [],
  helpedSomeoneSnippet: null,
  madeFinishedSnippet: null,
  recentLearnSnippet: null,
  skillsToImprove: [],
  keptValue: null,
  valuesIndependence: false,
  valuesHelping: false,
  valuesLearning: false,
  learningMethods: [],
  learningSocialPreference: null,
  forgotTimeSnippet: null,
};

function formatSentenceSnippet(
  parts: string[],
  blanks: string[] | undefined
): string | null {
  if (!blanks || blanks.every((b) => !b?.trim())) return null;
  return parts
    .map((p, i) => (i < parts.length - 1 ? `${p}${blanks[i]?.trim() || "..."}` : p))
    .join("");
}

export function extractMenteeContext(params: {
  riasec: RiasecSession | null;
  skills: SkillsSession | null;
  values: SkillsSession | null;
  learning: SkillsSession | null;
}): MenteeContext {
  const { riasec, skills, values, learning } = params;

  let topRiasec: RiasecCategoryCode[] = [];
  if (riasec && Object.values(riasec.answers).some((v) => v === "yes")) {
    const report = calculateRiasecReport(riasec);
    topRiasec = report.topCategories
      .filter((c) => c.score > 0)
      .map((c) => c.code);
  }

  const sAns = skills?.answers ?? {};
  const askedHelpItems =
    sAns["skills_1_asked_help"] &&
    !sAns["skills_1_asked_help"].skipped &&
    !sAns["skills_1_asked_help"].notSure
      ? [
          ...(sAns["skills_1_asked_help"].selected ?? []),
          ...(sAns["skills_1_asked_help"].otherText?.trim()
            ? [sAns["skills_1_asked_help"].otherText.trim()]
            : []),
        ]
      : [];

  const helpedSomeoneSnippet =
    sAns["skills_2_helped_someone"] &&
    !sAns["skills_2_helped_someone"].skipped &&
    !sAns["skills_2_helped_someone"].notSure
      ? formatSentenceSnippet(
          ["I helped ", " to ", "."],
          sAns["skills_2_helped_someone"].blanks
        )
      : null;

  const madeFinishedSnippet =
    sAns["skills_3_made_finished"] &&
    !sAns["skills_3_made_finished"].skipped &&
    !sAns["skills_3_made_finished"].notSure
      ? formatSentenceSnippet(
          ["I ", ". The hard part was ", "."],
          sAns["skills_3_made_finished"].blanks
        )
      : null;

  const recentLearnSnippet =
    sAns["skills_7_learned_recently"] &&
    !sAns["skills_7_learned_recently"].skipped &&
    !sAns["skills_7_learned_recently"].notSure
      ? formatSentenceSnippet(
          ["I learned ", " by ", "."],
          sAns["skills_7_learned_recently"].blanks
        )
      : null;

  const skillsToImprove =
    sAns["skills_5_improve_two"] &&
    !sAns["skills_5_improve_two"].skipped &&
    !sAns["skills_5_improve_two"].notSure
      ? [
          ...(sAns["skills_5_improve_two"].selected ?? []),
          ...(sAns["skills_5_improve_two"].otherText?.trim()
            ? [sAns["skills_5_improve_two"].otherText.trim()]
            : []),
        ]
      : [];

  const vAns = values?.answers ?? {};
  const topValues = [
    ...(vAns["values_1_top3_keep1"]?.selected ?? []),
    ...(vAns["values_1_top3_keep1"]?.otherText?.trim()
      ? [vAns["values_1_top3_keep1"].otherText.trim()]
      : []),
  ];
  const keptValue = vAns["values_1_top3_keep1"]?.keepOne ?? null;

  const valuesIndependence =
    topValues.includes("Freedom") || keptValue === "Freedom";
  const valuesHelping =
    topValues.includes("Helping others") || keptValue === "Helping others";
  const valuesLearning =
    topValues.includes("Learning") || keptValue === "Learning";

  const lAns = learning?.answers ?? {};
  const learningMethods =
    lAns["learning_1_new_thing"] &&
    !lAns["learning_1_new_thing"].skipped &&
    !lAns["learning_1_new_thing"].notSure
      ? [
          ...(lAns["learning_1_new_thing"].selected ?? []),
          ...(lAns["learning_1_new_thing"].otherText?.trim()
            ? [lAns["learning_1_new_thing"].otherText.trim()]
            : []),
        ]
      : [];

  const learningSocialPreference =
    lAns["learning_3_who_with"] &&
    !lAns["learning_3_who_with"].skipped &&
    !lAns["learning_3_who_with"].notSure
      ? lAns["learning_3_who_with"].otherText?.trim() ||
        lAns["learning_3_who_with"].choice ||
        null
      : null;

  const forgotTimeSnippet =
    lAns["learning_5_forgot_time"] &&
    !lAns["learning_5_forgot_time"].skipped &&
    !lAns["learning_5_forgot_time"].notSure
      ? formatSentenceSnippet(
          ["I was ", "."],
          lAns["learning_5_forgot_time"].blanks
        )
      : null;

  return {
    topRiasec,
    askedHelpItems,
    helpedSomeoneSnippet,
    madeFinishedSnippet,
    recentLearnSnippet,
    skillsToImprove,
    keptValue,
    valuesIndependence,
    valuesHelping,
    valuesLearning,
    learningMethods,
    learningSocialPreference,
    forgotTimeSnippet,
  };
}

const RIASEC_OPTION_KEYWORDS: Record<RiasecCategoryCode, string[]> = {
  R: ["fixing", "cooking", "hands", "try it", "practice"],
  I: ["studies", "solving", "search", "facts", "examples", "reading"],
  A: ["design", "drawing", "writing", "creativity", "pictures"],
  S: ["listening", "helping", "teamwork", "teacher", "group", "friends", "family"],
  E: ["organising", "leading", "success", "prove"],
  C: ["managing time", "money", "plan", "safety", "course", "slowly"],
};

function scoreOptionRelevance(option: string, ctx: MenteeContext): number {
  const lower = option.toLowerCase();
  if (lower.includes("not sure") || lower.includes("nothing yet")) return -1;

  let score = 0;

  ctx.topRiasec.forEach((code, idx) => {
    const weight = 3 - idx;
    const keywords = RIASEC_OPTION_KEYWORDS[code];
    if (keywords.some((kw) => lower.includes(kw))) {
      score += weight;
    }
  });

  if (ctx.valuesIndependence && (lower.includes("alone") || lower.includes("freedom"))) {
    score += 3;
  }
  if (ctx.valuesHelping && (lower.includes("help") || lower.includes("group") || lower.includes("teacher"))) {
    score += 3;
  }
  if (ctx.valuesLearning && (lower.includes("learn") || lower.includes("read") || lower.includes("course"))) {
    score += 2;
  }

  for (const item of ctx.askedHelpItems) {
    const firstWord = item.toLowerCase().split(" ")[0];
    if (firstWord.length > 3 && lower.includes(firstWord)) {
      score += 2;
    }
  }

  return score;
}

export function getPersonalizedOptions(
  question: SkillsQuestion,
  ctx: MenteeContext = EMPTY_CONTEXT
): string[] {
  const base = question.options ?? [];
  if (base.length === 0) return [];

  const hasContext =
    ctx.topRiasec.length > 0 ||
    ctx.askedHelpItems.length > 0 ||
    ctx.valuesIndependence ||
    ctx.valuesHelping ||
    ctx.valuesLearning;

  if (!hasContext) return base;

  return base
    .map((opt, idx) => ({ opt, idx, score: scoreOptionRelevance(opt, ctx) }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.idx - b.idx;
    })
    .map((entry) => entry.opt);
}

export function getWritingSuggestions(
  questionId: string,
  ctx: MenteeContext = EMPTY_CONTEXT
): string[][] {
  const sets: Record<string, string[][]> = {
    skills_2_helped_someone: [
      [
        ctx.askedHelpItems.length > 0
          ? `Earlier you tapped that people ask you for help with: ${ctx.askedHelpItems.join(", ")}. Can you think of one moment like that?`
          : "Think about a friend, family member, or classmate you helped recently.",
        "Keep it simple: who you helped and what you did together.",
        "You can tap “Not sure yet” if nothing comes to mind right now.",
      ],
      [
        "Remember a small moment—explaining homework, fixing a phone setting, or listening.",
        "You can type in any language.",
      ],
    ],
    skills_3_made_finished: [
      [
        ctx.helpedSomeoneSnippet
          ? `Earlier you wrote: “${ctx.helpedSomeoneSnippet}” — is there also something you made or finished yourself?`
          : "Think about a drawing, meal, repair, school project, or task you completed.",
        "What part took extra patience or effort?",
      ],
      [
        "Even a small everyday thing you finished counts.",
        "There is no right or wrong answer.",
      ],
    ],
    skills_7_learned_recently: [
      [
        ctx.madeFinishedSnippet
          ? `Thinking of “${ctx.madeFinishedSnippet}”, what is something new you learned recently?`
          : "Think of something new you picked up—by watching a video, practicing, or asking someone.",
        "It can be a practical skill, a school topic, or an everyday trick.",
      ],
      [
        "Remember a time you tried something new and figured it out.",
      ],
    ],
    values_4_look_up_to: [
      [
        ctx.keptValue
          ? `Since you chose “${ctx.keptValue}” as the value you would keep, who is someone who shows that quality?`
          : "Think of someone in your family, community, or the world whose character you respect.",
        "What one quality or action of theirs inspires you?",
      ],
      [
        "It can be a parent, teacher, friend, or someone you read about.",
      ],
    ],
    values_5_never_give_up: [
      [
        ctx.keptValue
          ? `You picked “${ctx.keptValue}” as your top value—would that be something you will not give up, or something else?`
          : "Think about something like honesty, family time, health, faith, or kindness.",
        "Finish the sentence in your own words—one short phrase is enough.",
      ],
      [
        "What matters so much that you would protect it no matter what?",
      ],
    ],
    values_6_day_well_spent: [
      [
        ctx.valuesHelping
          ? "Since helping others matters to you, think about a day when you helped someone or felt useful."
          : "Think about a day when you went to sleep feeling happy with how you spent it.",
        "Were you learning, creating, helping, or spending time with people you love?",
      ],
      [
        "Keep it real and simple—what makes a normal day feel good to you?",
      ],
    ],
    learning_5_forgot_time: [
      [
        ctx.learningMethods.length > 0
          ? `You said you like to learn by ${ctx.learningMethods.join(" and ")}—when did you get so absorbed in something that you forgot the time?`
          : "Think of an activity where an hour felt like five minutes.",
        "It could be drawing, fixing something, reading, cooking, coding, or talking.",
      ],
      [
        "What were you doing when you felt completely absorbed?",
      ],
    ],
    dreams_1_five_years: [
      [
        ctx.forgotTimeSnippet
          ? `Earlier you shared “${ctx.forgotTimeSnippet}” — imagine doing something you enjoy like that five years from now.`
          : ctx.topRiasec.length > 0
            ? `You showed interest in ${ctx.topRiasec.join(", ")} activities—imagine a normal good day doing things you enjoy.`
            : "Picture a normal, happy day five years from now—where are you and what are you doing?",
        "You don't need a job title; just describe what the day looks like.",
      ],
      [
        "Think about what kind of work, people, or surroundings would feel good.",
      ],
    ],
    dreams_5_try_this_year: [
      [
        ctx.skillsToImprove.length > 0
          ? `Earlier you said you want to improve ${ctx.skillsToImprove.join(" and ")}—what is one thing connected to that (or something new) you want to try this year?`
          : ctx.recentLearnSnippet
            ? `You recently shared: “${ctx.recentLearnSnippet}” — what is one next thing you want to try?`
            : "Pick one small, real thing you are curious to try this year.",
      ],
      [
        "Think of something you have been putting off because you weren't sure how to start.",
      ],
    ],
    dreams_6_small_step: [
      [
        ctx.learningSocialPreference
          ? `Since you learn best with “${ctx.learningSocialPreference}”, what is one tiny step you can take this week?`
          : "Make it tiny and doable this week—like watching one tutorial, asking one person, or practicing for 15 minutes.",
        "Small steps count.",
      ],
      [
        "What is one thing you could actually do in the next 7 days?",
      ],
    ],
  };

  return (
    sets[questionId] ?? [
      [
        "Write in your own words, in any language.",
        "You can tap “Not sure yet” anytime.",
      ],
    ]
  );
}
