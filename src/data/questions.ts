import { AssessmentQuestion } from "@/types/assessment";

/**
 * Exact 15 Personal Assessment questions (Parts A, B, C) with transparent
 * scoring signals for report generation.
 */
export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // Part A: Current Situation (Q1–Q5)
  {
    id: "q1_doing_now",
    domain: "clarity",
    domainLabel: "Part A · Current Situation",
    prompt: "What are you mainly doing now?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "studying",
        label: "Studying at school or college",
        signal: { tag: "Currently studying at school or college" },
      },
      {
        value: "working",
        label: "Working at a job",
        signal: { tag: "Currently working at a job" },
      },
      {
        value: "business",
        label: "Running a business",
        signal: { tag: "Currently running a business" },
      },
      {
        value: "learning_skills",
        label: "Learning new skills",
        signal: { tag: "Currently focused on learning new skills" },
      },
      {
        value: "family_responsibilities",
        label: "Managing family or other responsibilities",
        signal: { tag: "Currently managing family or other responsibilities" },
      },
      {
        value: "several",
        label: "Doing several of these",
        signal: { tag: "Currently balancing several commitments at once" },
      },
    ],
  },
  {
    id: "q2_life_feeling",
    domain: "confidence",
    domainLabel: "Part A · Current Situation",
    prompt: "How do you feel about your life right now?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "unhappy",
        label: "I am unhappy with how things are going",
        signal: { level: 1, tag: "Feeling unhappy with how things are going right now" },
      },
      {
        value: "want_improve",
        label: "I want things to improve",
        signal: { level: 1, tag: "Wanting things to improve from where they are" },
      },
      {
        value: "okay_grow",
        label: "I feel okay, but I want to grow",
        signal: { level: 2, tag: "Feeling okay overall and wanting to grow" },
      },
      {
        value: "happy_most",
        label: "I am happy with most things",
        signal: { level: 3, tag: "Feeling happy with most things" },
      },
      {
        value: "happy_goals",
        label: "I am happy and moving towards my goals",
        signal: { level: 3, tag: "Feeling happy and moving towards goals" },
      },
    ],
  },
  {
    id: "q3_next_year",
    domain: "clarity",
    domainLabel: "Part A · Current Situation",
    prompt: "Do you know what you want to achieve in the next year?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "not_sure",
        label: "No, I am not sure",
        signal: { level: 1, tag: "Not yet sure what to achieve in the next year" },
      },
      {
        value: "few_ideas",
        label: "I have a few ideas",
        signal: { level: 2, tag: "Has a few ideas for the next year" },
      },
      {
        value: "know_not_how",
        label: "I know what I want, but not how to reach it",
        signal: { level: 2, tag: "Knows the goal for the next year, but not yet how to reach it" },
      },
      {
        value: "clear_some_steps",
        label: "I have a clear goal and some steps",
        signal: { level: 3, tag: "Has a clear one-year goal and some steps" },
      },
      {
        value: "clear_plan",
        label: "I have a clear goal and a plan",
        signal: { level: 3, tag: "Has a clear one-year goal and a plan" },
      },
    ],
  },
  {
    id: "q4_resources",
    domain: "barriers",
    domainLabel: "Part A · Current Situation",
    prompt: "What do you have access to for learning and growth?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "very_few",
        label: "Very few resources",
        signal: {
          level: 1,
          barrier: "Limited access to learning and growth resources (opportunity/access limit)",
        },
      },
      {
        value: "books",
        label: "Books or learning materials",
        signal: { level: 2, tag: "Has access to books or learning materials" },
      },
      {
        value: "phone_internet",
        label: "A phone and internet",
        signal: { level: 2, tag: "Has access to a phone and internet" },
      },
      {
        value: "computer_internet",
        label: "A computer and internet",
        signal: { level: 3, tag: "Has access to a computer and internet" },
      },
      {
        value: "mentors",
        label: "Teachers, mentors, or people who can guide me",
        signal: { level: 3, tag: "Has access to teachers, mentors, or people who can guide" },
      },
      {
        value: "several_resources",
        label: "Several of these resources",
        signal: { level: 3, tag: "Has access to several learning and growth resources" },
      },
    ],
  },
  {
    id: "q5_biggest_challenge",
    domain: "barriers",
    domainLabel: "Part A · Current Situation",
    prompt: "What is your biggest challenge right now?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "dont_know_what",
        label: "I do not know what to do",
        signal: { level: 1, barrier: "Uncertain about what direction or steps to take" },
      },
      {
        value: "lack_skills",
        label: "I do not have the skills I need",
        signal: { level: 1, barrier: "Missing needed skills right now" },
      },
      {
        value: "start_finish",
        label: "I find it hard to start or finish tasks",
        signal: { level: 1, barrier: "Difficulty starting or finishing tasks" },
      },
      {
        value: "time_resources",
        label: "I do not have enough time or resources",
        signal: { level: 1, barrier: "Limited time or resources (external/opportunity constraint)" },
      },
      {
        value: "surroundings",
        label: "My surroundings or responsibilities limit me",
        signal: { level: 1, barrier: "Surroundings or responsibilities limiting progress" },
      },
      {
        value: "lack_confidence",
        label: "I lack confidence",
        signal: { level: 1, barrier: "Low confidence right now" },
      },
      {
        value: "other_challenge",
        label: "I have another challenge",
        signal: { level: 1, barrier: "Facing another personal challenge not listed" },
      },
    ],
  },

  // Part B: Interests and Goals (Q6–Q9)
  {
    id: "q6_enjoy_activities",
    domain: "direction",
    domainLabel: "Part B · Interests and Goals",
    prompt: "Which activities do you enjoy most?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "solving_problems",
        label: "Solving problems",
        signal: { interest: "Solving problems" },
      },
      {
        value: "helping_teaching",
        label: "Helping or teaching people",
        signal: { interest: "Helping or teaching people" },
      },
      {
        value: "creating_sharing",
        label: "Creating things or sharing ideas",
        signal: { interest: "Creating things or sharing ideas" },
      },
      {
        value: "leading_organising",
        label: "Leading or organising people",
        signal: { interest: "Leading or organising people" },
      },
      {
        value: "researching_learning",
        label: "Researching and learning new things",
        signal: { interest: "Researching and learning new things" },
      },
      {
        value: "building_repairing",
        label: "Building, repairing, or working with tools",
        signal: { interest: "Building, repairing, or working with tools" },
      },
      {
        value: "not_sure_yet",
        label: "I am not sure yet",
        signal: { tag: "Still exploring which activities are most enjoyable" },
      },
    ],
  },
  {
    id: "q7_like_to_learn",
    domain: "direction",
    domainLabel: "Part B · Interests and Goals",
    prompt: "What would you most like to learn?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "speaking_writing",
        label: "Speaking and writing better",
        signal: { interest: "Speaking and writing better" },
      },
      {
        value: "tech_computers",
        label: "Technology and computers",
        signal: { interest: "Technology and computers" },
      },
      {
        value: "leadership_teamwork",
        label: "Leadership and teamwork",
        signal: { interest: "Leadership and teamwork" },
      },
      {
        value: "design_creative",
        label: "Design and creative skills",
        signal: { interest: "Design and creative skills" },
      },
      {
        value: "business_money",
        label: "Business and money management",
        signal: { interest: "Business and money management" },
      },
      {
        value: "problem_solving",
        label: "Problem-solving and critical thinking",
        signal: { interest: "Problem-solving and critical thinking" },
      },
      {
        value: "time_tasks",
        label: "Managing my time and tasks",
        signal: { interest: "Managing time and tasks" },
      },
      {
        value: "practical_technical",
        label: "A practical or technical skill",
        signal: { interest: "A practical or technical skill" },
      },
      {
        value: "not_sure_yet",
        label: "I am not sure yet",
        signal: { tag: "Not yet sure what to learn next" },
      },
    ],
  },
  {
    id: "q8_feel_proud",
    domain: "direction",
    domainLabel: "Part B · Interests and Goals",
    prompt: "What would make you feel proud of yourself?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "difficult_skill",
        label: "Learning a difficult skill",
        signal: { interest: "Mastering a difficult skill" },
      },
      {
        value: "helping_someone",
        label: "Helping someone improve",
        signal: { interest: "Helping someone improve" },
      },
      {
        value: "creating_useful",
        label: "Creating something useful",
        signal: { interest: "Creating something useful" },
      },
      {
        value: "leading_project",
        label: "Leading a successful project",
        signal: { interest: "Leading a successful project" },
      },
      {
        value: "doing_well",
        label: "Doing well in my studies or work",
        signal: { interest: "Doing well in studies or work" },
      },
      {
        value: "independent",
        label: "Becoming more independent",
        signal: { interest: "Becoming more independent" },
      },
      {
        value: "personal_goal",
        label: "Reaching a personal goal",
        signal: { interest: "Reaching a personal goal" },
      },
    ],
  },
  {
    id: "q9_free_time",
    domain: "direction",
    domainLabel: "Part B · Interests and Goals",
    prompt: "What do you usually do in your free time?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "learn_new",
        label: "Learn something new",
        signal: { level: 3, interest: "Learning new things in free time" },
      },
      {
        value: "build_create",
        label: "Build or create something",
        signal: { level: 3, interest: "Building or creating in free time" },
      },
      {
        value: "help_talk",
        label: "Spend time helping or talking to people",
        signal: { level: 2, interest: "Helping or talking with people" },
      },
      {
        value: "read_research",
        label: "Read, research, or explore ideas",
        signal: { level: 3, interest: "Reading, researching, or exploring ideas" },
      },
      {
        value: "plan_organise",
        label: "Plan or organise things",
        signal: { level: 3, interest: "Planning or organising things" },
      },
      {
        value: "watch_relax",
        label: "Watch videos, play games, or relax",
        signal: { level: 1, tag: "Uses free time mainly to unwind and relax" },
      },
      {
        value: "different_things",
        label: "Do different things at different times",
        signal: { level: 2, tag: "Varies free-time activities depending on the moment" },
      },
    ],
  },

  // Part C: Skills and Work Habits (Q10–Q15)
  {
    id: "q10_explain_thoughts",
    domain: "communication",
    domainLabel: "Part C · Skills and Work Habits",
    prompt: "How well can you explain your thoughts to others?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "very_difficult",
        label: "I find it very difficult",
        signal: { level: 1, tag: "Finds it very difficult to explain thoughts to others" },
      },
      {
        value: "simple_things",
        label: "I can explain simple things",
        signal: { level: 2, tag: "Can explain simple things clearly" },
      },
      {
        value: "usually_clear",
        label: "I can usually explain myself clearly",
        signal: { level: 2, tag: "Can usually explain thoughts clearly" },
      },
      {
        value: "explain_well",
        label: "I can explain my ideas well",
        signal: { level: 3, tag: "Explains ideas well to others" },
      },
      {
        value: "difficult_simple",
        label: "I can explain difficult ideas in simple words",
        signal: { level: 3, tag: "Can explain difficult ideas in simple words" },
      },
    ],
  },
  {
    id: "q11_learn_new",
    domain: "learning",
    domainLabel: "Part C · Skills and Work Habits",
    prompt: "When you want to learn something new, what do you usually do?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "dont_know_start",
        label: "I do not know where to start",
        signal: { level: 1, tag: "Often unsure where to start when learning something new" },
      },
      {
        value: "need_guide",
        label: "I need someone to guide me",
        signal: { level: 1, tag: "Needs guidance to get started with new learning" },
      },
      {
        value: "some_help",
        label: "I learn with some help",
        signal: { level: 2, tag: "Learns new things with some help" },
      },
      {
        value: "by_myself",
        label: "I can learn by myself",
        signal: { level: 3, tag: "Able to learn independently" },
      },
      {
        value: "myself_and_others",
        label: "I can learn by myself and help others learn",
        signal: { level: 3, tag: "Learns independently and helps others learn" },
      },
    ],
  },
  {
    id: "q12_finish_tasks",
    domain: "consistency",
    domainLabel: "Part C · Skills and Work Habits",
    prompt: "How often do you finish important tasks you start?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "rarely",
        label: "Rarely",
        signal: { level: 1, tag: "Rarely finishes important tasks once started" },
      },
      {
        value: "sometimes",
        label: "Sometimes",
        signal: { level: 1, tag: "Sometimes finishes important tasks once started" },
      },
      {
        value: "half_time",
        label: "About half the time",
        signal: { level: 2, tag: "Finishes important tasks about half the time" },
      },
      {
        value: "most_time",
        label: "Most of the time",
        signal: { level: 3, tag: "Finishes important tasks most of the time" },
      },
      {
        value: "almost_always",
        label: "Almost always",
        signal: { level: 3, tag: "Almost always finishes important tasks started" },
      },
    ],
  },
  {
    id: "q13_when_wrong",
    domain: "learning",
    domainLabel: "Part C · Skills and Work Habits",
    prompt: "What do you usually do when something goes wrong?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "give_up",
        label: "I often give up",
        signal: { level: 1, tag: "Tends to give up when something goes wrong" },
      },
      {
        value: "feel_stuck",
        label: "I feel stuck and do not know what to do",
        signal: { level: 1, tag: "Feels stuck when something goes wrong" },
      },
      {
        value: "ask_help",
        label: "I ask someone for help",
        signal: { level: 2, tag: "Asks someone for help when things go wrong" },
      },
      {
        value: "try_another",
        label: "I try another way",
        signal: { level: 3, tag: "Tries another way when something goes wrong" },
      },
      {
        value: "look_cause",
        label: "I look for the cause, learn from it, and try again",
        signal: { level: 3, tag: "Looks for the cause, learns from setbacks, and tries again" },
      },
    ],
  },
  {
    id: "q14_manage_time",
    domain: "consistency",
    domainLabel: "Part C · Skills and Work Habits",
    prompt: "How do you manage your time and tasks?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "no_plan",
        label: "I usually do things without a plan",
        signal: { level: 1, tag: "Usually acts without a plan for time and tasks" },
      },
      {
        value: "make_not_follow",
        label: "I make plans but often do not follow them",
        signal: { level: 1, tag: "Makes plans but often struggles to follow them" },
      },
      {
        value: "focus_when_can",
        label: "I focus on important tasks when I can",
        signal: { level: 2, tag: "Focuses on important tasks when possible" },
      },
      {
        value: "usually_follow",
        label: "I usually follow a plan",
        signal: { level: 3, tag: "Usually follows a plan for time and tasks" },
      },
      {
        value: "plan_priorities",
        label: "I plan, set priorities, and adjust when needed",
        signal: { level: 3, tag: "Plans, sets priorities, and adjusts when needed" },
      },
    ],
  },
  {
    id: "q15_proof_of_work",
    domain: "confidence",
    domainLabel: "Part C · Skills and Work Habits",
    prompt: "What have you done that shows what you can do?",
    type: "single",
    allowSkip: true,
    options: [
      {
        value: "no_example",
        label: "I have not found an example yet",
        signal: { level: 1, tag: "Has not yet identified an example of completed work" },
      },
      {
        value: "learned_not_used",
        label: "I have learned something but have not used it much",
        signal: { level: 1, tag: "Has learned something but not applied it much yet" },
      },
      {
        value: "practice_tasks",
        label: "I have completed practice tasks",
        signal: { level: 2, tag: "Has completed practice tasks" },
      },
      {
        value: "completed_project",
        label: "I have completed a project, assignment, or useful piece of work",
        signal: { level: 3, tag: "Has completed a project, assignment, or useful piece of work" },
      },
      {
        value: "reviewable_work",
        label: "I have work or results that others can review",
        signal: { level: 3, tag: "Has work or results that others can review" },
      },
    ],
  },
];
