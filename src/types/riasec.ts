export type RiasecCategoryCode = "R" | "I" | "A" | "S" | "E" | "C";

export interface RiasecCategoryInfo {
  code: RiasecCategoryCode;
  name: string;
  shortDescription: string;
  detailedDescription: string;
  exampleActivities: string[];
}

export interface RiasecItem {
  id: string;
  number: number;
  category: RiasecCategoryCode;
  statement: string;
}

export type RiasecRating = "yes" | "no";

export type RiasecAnswersMap = Record<string, RiasecRating>;

export interface RiasecSession {
  referenceId: string;
  startedAt: string;
  completedAt?: string;
  currentIndex: number;
  answers: RiasecAnswersMap;
}

export interface RiasecCategoryScore {
  code: RiasecCategoryCode;
  name: string;
  score: number;
  maxScore: number;
  percentage: number;
  answeredCount: number;
  totalItems: number;
}

export interface RiasecTieGroup {
  rank: number;
  score: number;
  codes: RiasecCategoryCode[];
}

export interface RiasecReport {
  referenceId: string;
  completedAt: string;
  totalItems: number;
  answeredCount: number;
  yesNumbers: number[];
  categoryScores: RiasecCategoryScore[];
  /** Primary 3-letter Holland Code (canonical R-I-A-S-E-C order breaks display ties, while tieGroups documents every tie). */
  hollandCode: string;
  topCategories: RiasecCategoryScore[];
  hasTiesInTopThree: boolean;
  tieNote: string | null;
  tieGroups: RiasecTieGroup[];
  scoringNote: string;
  scopeNote: string;
}
