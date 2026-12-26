export type SkillsQuestionKind =
  | "multi"
  | "single"
  | "sentence"
  | "level_matrix"
  | "this_or_that"
  | "top3_keep1";

export interface SkillsQuestion {
  id: string;
  number: number;
  prompt: string;
  kind: SkillsQuestionKind;
  maxSelections?: number;
  options?: string[];
  /** For "sentence": alternating text segments around blanks, e.g. ["I helped ", " to ", "."] */
  sentenceParts?: string[];
  placeholders?: string[];
  /** For "level_matrix" */
  items?: string[];
  levels?: string[];
  /** For "this_or_that" */
  pairs?: [string, string][];
}

export interface SkillsAnswer {
  selected?: string[];
  choice?: string;
  otherText?: string;
  blanks?: string[];
  levels?: Record<string, string>;
  pairs?: Record<number, string>;
  keepOne?: string;
  notSure?: boolean;
  skipped?: boolean;
}

export type SkillsAnswersMap = Record<string, SkillsAnswer>;

export interface SkillsSession {
  referenceId: string;
  startedAt: string;
  completedAt?: string;
  currentIndex: number;
  answers: SkillsAnswersMap;
}
