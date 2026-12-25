export type AssessmentDomain =
  | "clarity"
  | "consistency"
  | "learning"
  | "communication"
  | "confidence"
  | "direction"
  | "barriers";

export type QuestionType = "single" | "multi";

export interface OptionSignal {
  /** Relative score for its domain (1 = low/emerging, 2 = developing, 3 = steady/strong). */
  level?: 1 | 2 | 3;
  /** Short, factual tag describing what this choice indicates. */
  tag?: string;
  /** Direction or interest label when applicable. */
  interest?: string;
  /** Barrier label when applicable. */
  barrier?: string;
}

export interface QuestionOption {
  value: string;
  label: string;
  description?: string;
  signal?: OptionSignal;
}

export interface AssessmentQuestion {
  id: string;
  domain: AssessmentDomain;
  domainLabel: string;
  prompt: string;
  type: QuestionType;
  maxSelections?: number;
  allowSkip: boolean;
  options: QuestionOption[];
}

export type AnswerValue = string | string[] | "SKIPPED";

export type AnswersMap = Record<string, AnswerValue>;

export interface AssessmentSession {
  referenceId: string;
  startedAt: string;
  completedAt?: string;
  currentIndex: number;
  answers: AnswersMap;
}

export interface ReportSection {
  title: string;
  /** Direct observations grounded in the answers provided. */
  reportedFacts: string[];
  /** Careful, non-absolute interpretations suggested by patterns. */
  interpretations: string[];
}

export interface SuggestedPriority {
  title: string;
  reason: string;
  nextExploration: string;
}

export interface AssessmentReport {
  referenceId: string;
  completedAt: string;
  totalQuestions: number;
  answeredCount: number;
  skippedCount: number;
  currentPosition: ReportSection;
  possibleStrengths: ReportSection;
  developmentAreas: ReportSection;
  interestsAndDirection: ReportSection;
  possibleBarriers: ReportSection;
  suggestedPriorities: SuggestedPriority[];
  transparencyNote: string;
}
