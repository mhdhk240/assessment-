import {
  RiasecCategoryCode,
  RiasecCategoryInfo,
  RiasecItem,
  RiasecRating,
} from "@/types/riasec";

export const RIASEC_CATEGORIES: Record<RiasecCategoryCode, RiasecCategoryInfo> = {
  R: {
    code: "R",
    name: "Realistic",
    shortDescription: "Practical and hands-on interests",
    detailedDescription:
      "Realistic interests center on practical, hands-on tasks involving tools, machines, animals, cooking, or outdoor work. People who score high here often prefer tangible, real-world results.",
    exampleActivities: [
      "Working on cars, building, or assembling things",
      "Working outdoors or caring for animals",
      "Cooking or hands-on practical work",
    ],
  },
  I: {
    code: "I",
    name: "Investigative",
    shortDescription: "Research and problem-solving interests",
    detailedDescription:
      "Investigative interests center on observing, analyzing, solving puzzles, working with numbers, and understanding how things work. People who score high here enjoy science, math, and careful investigation.",
    exampleActivities: [
      "Doing puzzles or science experiments",
      "Figuring out how things work",
      "Working with math, numbers, or charts",
    ],
  },
  A: {
    code: "A",
    name: "Artistic",
    shortDescription: "Creative and expressive interests",
    detailedDescription:
      "Artistic interests center on creative expression, original ideas, writing, music, drawing, or performing. People who score high here often enjoy independent, open-ended creative work.",
    exampleActivities: [
      "Creative writing, drawing, or playing music",
      "Acting in plays or videos",
      "Reading about art and music or working independently",
    ],
  },
  S: {
    code: "S",
    name: "Social",
    shortDescription: "Helping and teaching interests",
    detailedDescription:
      "Social interests center on supporting, teaching, training, and collaborating with other people. People who score high here often enjoy teamwork, helping others solve problems, and learning about people.",
    exampleActivities: [
      "Teaching, training, or helping people",
      "Working in teams and discussing important issues",
      "Helping sick or hurt people get better",
    ],
  },
  E: {
    code: "E",
    name: "Enterprising",
    shortDescription: "Leadership and persuasion interests",
    detailedDescription:
      "Enterprising interests center on leading, motivating, persuading, selling, and taking initiative. People who score high here often enjoy setting big goals, taking on responsibilities, or starting ventures.",
    exampleActivities: [
      "Leading others, giving speeches, or selling things",
      "Convincing or influencing people",
      "Starting a business or taking on new responsibilities",
    ],
  },
  C: {
    code: "C",
    name: "Conventional",
    shortDescription: "Organising and structured-work interests",
    detailedDescription:
      "Conventional interests center on neatness, clear rules, accurate records, and structured office work. People who score high here often enjoy organizing details and following clear instructions.",
    exampleActivities: [
      "Keeping things neat, organized, and accurate",
      "Filing, typing, or keeping records and notes",
      "Following clear rules and working in an office",
    ],
  },
};

export const RIASEC_ORDER: RiasecCategoryCode[] = ["R", "I", "A", "S", "E", "C"];

export const RIASEC_RATING_OPTIONS: {
  value: RiasecRating;
  label: string;
  helper: string;
}[] = [
  {
    value: "yes",
    label: "Yes",
    helper: "I agree with this or it sounds like me",
  },
  {
    value: "no",
    label: "No",
    helper: "This does not sound like me",
  },
];

/**
 * Standard 42-question RIASEC test (7 items per category, Yes = 1 point, No = 0 points).
 */
export const RIASEC_ITEMS: RiasecItem[] = [
  { id: "riasec_1", number: 1, category: "R", statement: "I like to work on cars." },
  { id: "riasec_2", number: 2, category: "I", statement: "I like to do puzzles." },
  { id: "riasec_3", number: 3, category: "A", statement: "I am good at working by myself." },
  { id: "riasec_4", number: 4, category: "S", statement: "I like to work in teams." },
  { id: "riasec_5", number: 5, category: "E", statement: "I am a very motivated person and I set big goals for myself." },
  { id: "riasec_6", number: 6, category: "C", statement: "I like to keep things neat and organized (like files, desks, or offices)." },
  { id: "riasec_7", number: 7, category: "R", statement: "I like to build things." },
  { id: "riasec_8", number: 8, category: "A", statement: "I like to read about art and music." },
  { id: "riasec_9", number: 9, category: "C", statement: "I like to have clear rules and instructions to follow." },
  { id: "riasec_10", number: 10, category: "E", statement: "I like to try to convince or influence other people." },
  { id: "riasec_11", number: 11, category: "I", statement: "I like to do science experiments." },
  { id: "riasec_12", number: 12, category: "S", statement: "I like to teach or train people." },
  { id: "riasec_13", number: 13, category: "S", statement: "I like trying to help people solve their problems." },
  { id: "riasec_14", number: 14, category: "R", statement: "I like to take care of animals." },
  { id: "riasec_15", number: 15, category: "C", statement: "I would not mind working 8 hours a day in an office." },
  { id: "riasec_16", number: 16, category: "E", statement: "I like selling things." },
  { id: "riasec_17", number: 17, category: "A", statement: "I enjoy creative writing." },
  { id: "riasec_18", number: 18, category: "I", statement: "I enjoy science." },
  { id: "riasec_19", number: 19, category: "E", statement: "I am quick to take on new responsibilities." },
  { id: "riasec_20", number: 20, category: "S", statement: "I am interested in helping sick or hurt people get better." },
  { id: "riasec_21", number: 21, category: "I", statement: "I enjoy figuring out how things work." },
  { id: "riasec_22", number: 22, category: "R", statement: "I like putting things together or assembling things." },
  { id: "riasec_23", number: 23, category: "A", statement: "I am a creative person." },
  { id: "riasec_24", number: 24, category: "C", statement: "I pay close attention to small details." },
  { id: "riasec_25", number: 25, category: "C", statement: "I like to do filing, typing, or office work." },
  { id: "riasec_26", number: 26, category: "I", statement: "I like to look closely at things (like problems or situations)." },
  { id: "riasec_27", number: 27, category: "A", statement: "I like to play music or sing." },
  { id: "riasec_28", number: 28, category: "S", statement: "I enjoy learning about other cultures." },
  { id: "riasec_29", number: 29, category: "E", statement: "I would like to start my own business." },
  { id: "riasec_30", number: 30, category: "R", statement: "I like to cook." },
  { id: "riasec_31", number: 31, category: "A", statement: "I like acting in plays or videos." },
  { id: "riasec_32", number: 32, category: "R", statement: "I am a practical person who likes real-world results." },
  { id: "riasec_33", number: 33, category: "I", statement: "I like working with numbers or charts." },
  { id: "riasec_34", number: 34, category: "S", statement: "I like to get into discussions about important issues." },
  { id: "riasec_35", number: 35, category: "C", statement: "I am good at keeping records and notes of my work." },
  { id: "riasec_36", number: 36, category: "E", statement: "I like to lead." },
  { id: "riasec_37", number: 37, category: "R", statement: "I like working outdoors." },
  { id: "riasec_38", number: 38, category: "C", statement: "I would like to work in an office." },
  { id: "riasec_39", number: 39, category: "I", statement: "I am good at math." },
  { id: "riasec_40", number: 40, category: "S", statement: "I like helping people." },
  { id: "riasec_41", number: 41, category: "A", statement: "I like to draw." },
  { id: "riasec_42", number: 42, category: "E", statement: "I like to give speeches." },
];
