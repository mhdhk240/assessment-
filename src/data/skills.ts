import { SkillsQuestion } from "@/types/skills";

export const SKILL_ITEMS = [
  "Speaking",
  "Writing",
  "Technology",
  "Solving problems",
  "Managing time",
  "Teamwork and leading",
  "Design",
  "Handling money",
  "Working with your hands",
];

export const SKILL_LEVELS = [
  "Not yet",
  "A little",
  "Good",
  "I can help others",
];

export const SKILLS_QUESTIONS: SkillsQuestion[] = [
  {
    id: "skills_1_asked_help",
    number: 1,
    prompt: "What do people ask you to help with?",
    kind: "multi",
    maxSelections: 3,
    options: [
      "Studies",
      "Phone or computer",
      "Fixing things",
      "Cooking",
      "Design or drawing",
      "Writing or translating",
      "Listening and advice",
      "Organising",
      "Nothing yet",
    ],
  },
  {
    id: "skills_2_helped_someone",
    number: 2,
    prompt: "Tell us about one time you helped someone.",
    kind: "sentence",
    sentenceParts: ["I helped ", " to ", "."],
    placeholders: ["who", "do what"],
  },
  {
    id: "skills_3_made_finished",
    number: 3,
    prompt: "What is something you made or finished that made you happy?",
    kind: "sentence",
    sentenceParts: ["I ", ". The hard part was ", "."],
    placeholders: ["made or finished something", "what was hard"],
  },
  {
    id: "skills_4_levels",
    number: 4,
    prompt: "How well can you do these?",
    kind: "level_matrix",
    items: SKILL_ITEMS,
    levels: SKILL_LEVELS,
  },
  {
    id: "skills_5_improve_two",
    number: 5,
    prompt: "Which two do you most want to improve?",
    kind: "multi",
    maxSelections: 2,
    options: SKILL_ITEMS,
  },
  {
    id: "skills_6_first_step",
    number: 6,
    prompt: "You get a task you have never done. What do you do first?",
    kind: "single",
    options: [
      "Just try",
      "Search or watch",
      "Ask someone",
      "Make a plan",
      "I feel stuck",
    ],
  },
  {
    id: "skills_7_learned_recently",
    number: 7,
    prompt: "What did you learn recently?",
    kind: "sentence",
    sentenceParts: ["I learned ", " by ", "."],
    placeholders: ["what you learned", "how you learned it"],
  },
];
