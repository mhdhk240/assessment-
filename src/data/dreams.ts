import { SkillsQuestion } from "@/types/skills";

export const DREAMS_QUESTIONS: SkillsQuestion[] = [
  {
    id: "dreams_1_five_years",
    number: 1,
    prompt: "Imagine a good day five years from now. What are you doing?",
    kind: "sentence",
    sentenceParts: ["I am ", "."],
    placeholders: ["what you are doing on a good day"],
  },
  {
    id: "dreams_2_why_that_life",
    number: 2,
    prompt: "Why do you want that life?",
    kind: "multi",
    maxSelections: 2,
    options: [
      "Family",
      "Money and safety",
      "I enjoy it",
      "To help people",
      "To prove myself",
      "Respect",
    ],
  },
  {
    id: "dreams_3_how_clear",
    number: 3,
    prompt: "How clear is this dream?",
    kind: "single",
    options: [
      "Very clear",
      "Somewhat",
      "Just an idea",
      "Don't know yet",
    ],
  },
  {
    id: "dreams_4_stopping_now",
    number: 4,
    prompt: "What is stopping you now?",
    kind: "single",
    options: [
      "Money",
      "Time",
      "Don't know how",
      "Fear",
      "No support",
      "Not sure",
    ],
  },
  {
    id: "dreams_5_try_this_year",
    number: 5,
    prompt: "What do you want to try this year?",
    kind: "sentence",
    sentenceParts: ["I want to try ", "."],
    placeholders: ["one thing you want to try"],
  },
  {
    id: "dreams_6_small_step",
    number: 6,
    prompt: "What small step can you take this week?",
    kind: "sentence",
    sentenceParts: ["This week I will ", "."],
    placeholders: ["one small step"],
  },
];
