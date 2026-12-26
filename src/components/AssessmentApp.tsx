"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ASSESSMENT_QUESTIONS } from "@/data/questions";
import { RIASEC_ITEMS } from "@/data/riasec";
import { DREAMS_QUESTIONS } from "@/data/dreams";
import { LEARNING_QUESTIONS } from "@/data/learning";
import { SKILLS_QUESTIONS } from "@/data/skills";
import { VALUES_QUESTIONS } from "@/data/values";
import { extractMenteeContext } from "@/lib/adaptive";
import { buildCombinedReport } from "@/lib/combinedReport";
import { generateAssessmentReport } from "@/lib/report";
import {
  calculateRiasecReport,
  generateRiasecReferenceId,
} from "@/lib/riasec";
import {
  clearRiasecSession,
  getServerRiasecSnapshot,
  loadRiasecSession,
  saveRiasecSession,
  subscribeRiasecSession,
} from "@/lib/riasecStorage";
import {
  clearDreamsSession,
  getServerDreamsSnapshot,
  loadDreamsSession,
  saveDreamsSession,
  subscribeDreamsSession,
} from "@/lib/dreamsStorage";
import {
  clearLearningSession,
  getServerLearningSnapshot,
  loadLearningSession,
  saveLearningSession,
  subscribeLearningSession,
} from "@/lib/learningStorage";
import {
  getServerMenteeProfile,
  loadMenteeProfile,
  MenteeProfile,
  saveMenteeProfile,
  subscribeMenteeProfile,
} from "@/lib/menteeStorage";
import {
  clearSkillsSession,
  getServerSkillsSnapshot,
  loadSkillsSession,
  saveSkillsSession,
  subscribeSkillsSession,
} from "@/lib/skillsStorage";
import {
  clearValuesSession,
  getServerValuesSnapshot,
  loadValuesSession,
  saveValuesSession,
  subscribeValuesSession,
} from "@/lib/valuesStorage";
import {
  clearSession,
  getServerSessionSnapshot,
  loadSession,
  saveSession,
  subscribeSession,
} from "@/lib/storage";
import { AnswerValue, AssessmentSession } from "@/types/assessment";
import { RiasecRating, RiasecSession } from "@/types/riasec";
import { SkillsAnswer, SkillsSession } from "@/types/skills";
import { BeforeWeBeginScreen } from "./BeforeWeBeginScreen";
import { CombinedReportScreen } from "./CombinedReportScreen";
import { LandingHeroScreen } from "./LandingHeroScreen";
import { QuestionScreen } from "./QuestionScreen";
import { ReportScreen } from "./ReportScreen";
import { RiasecQuestionScreen } from "./RiasecQuestionScreen";
import { RiasecReportScreen } from "./RiasecReportScreen";
import { SkillsQuestionScreen } from "./SkillsQuestionScreen";
import { SkillsReportScreen } from "./SkillsReportScreen";
import { ModuleId, WelcomeScreen } from "./WelcomeScreen";

type ViewState =
  | "landing"
  | "details"
  | "welcome"
  | "personal"
  | "personal_report"
  | "riasec"
  | "riasec_report"
  | "skills"
  | "skills_report"
  | "values"
  | "values_report"
  | "learning"
  | "learning_report"
  | "dreams"
  | "dreams_report"
  | "combined_report";

function createNewRiasecSession(): RiasecSession {
  return {
    referenceId: generateRiasecReferenceId(),
    startedAt: new Date().toISOString(),
    currentIndex: 0,
    answers: {},
  };
}

function createNewSkillsSession(): SkillsSession {
  return {
    referenceId: `SK-${new Date().getFullYear()}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`,
    startedAt: new Date().toISOString(),
    currentIndex: 0,
    answers: {},
  };
}

export function AssessmentApp() {
  const [view, setView] = useState<ViewState>("landing");

  const navigateTo = useCallback((nextView: ViewState) => {
    setView(nextView);
    if (typeof window !== "undefined") {
      window.history.pushState({ view: nextView }, "", window.location.pathname);
    }
  }, []);

  const [session, setSession] = useState<AssessmentSession | null>(null);
  const savedPersonalSession = useSyncExternalStore(
    subscribeSession,
    loadSession,
    getServerSessionSnapshot
  );

  const [riasecSession, setRiasecSession] = useState<RiasecSession | null>(null);
  const savedRiasecSession = useSyncExternalStore(
    subscribeRiasecSession,
    loadRiasecSession,
    getServerRiasecSnapshot
  );

  const [skillsSession, setSkillsSession] = useState<SkillsSession | null>(null);
  const savedSkillsSession = useSyncExternalStore(
    subscribeSkillsSession,
    loadSkillsSession,
    getServerSkillsSnapshot
  );

  const [valuesSession, setValuesSession] = useState<SkillsSession | null>(null);
  const savedValuesSession = useSyncExternalStore(
    subscribeValuesSession,
    loadValuesSession,
    getServerValuesSnapshot
  );

  const [learningSession, setLearningSession] = useState<SkillsSession | null>(null);
  const savedLearningSession = useSyncExternalStore(
    subscribeLearningSession,
    loadLearningSession,
    getServerLearningSnapshot
  );

  const [dreamsSession, setDreamsSession] = useState<SkillsSession | null>(null);
  const savedDreamsSession = useSyncExternalStore(
    subscribeDreamsSession,
    loadDreamsSession,
    getServerDreamsSnapshot
  );

  const menteeProfile = useSyncExternalStore(
    subscribeMenteeProfile,
    loadMenteeProfile,
    getServerMenteeProfile
  );

  const activePersonal = session ?? savedPersonalSession;
  const activeRiasec = riasecSession ?? savedRiasecSession;
  const activeSkills = skillsSession ?? savedSkillsSession;
  const activeValues = valuesSession ?? savedValuesSession;
  const activeLearning = learningSession ?? savedLearningSession;
  const activeDreams = dreamsSession ?? savedDreamsSession;

  const menteeContext = useMemo(
    () =>
      extractMenteeContext({
        riasec: activeRiasec,
        skills: activeSkills,
        values: activeValues,
        learning: activeLearning,
      }),
    [activeRiasec, activeSkills, activeValues, activeLearning]
  );

  // Sync browser Back / Forward buttons (and mobile swipe-back) with app views
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.history.state?.view) {
      window.history.replaceState({ view: "landing" }, "", window.location.pathname);
    }
    const onPopState = (event: PopStateEvent) => {
      const nextView = (event.state?.view as ViewState | undefined) ?? "landing";
      setView(nextView);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const completedModules = useMemo<Record<ModuleId, boolean>>(() => {
    return {
      riasec: Boolean(activeRiasec?.completedAt),
      skills: Boolean(activeSkills?.completedAt),
      values: Boolean(activeValues?.completedAt),
      learning: Boolean(activeLearning?.completedAt),
      goals: Boolean(activeDreams?.completedAt),
    };
  }, [activeRiasec, activeSkills, activeValues, activeLearning, activeDreams]);

  const currentQuestion =
    session && session.currentIndex < ASSESSMENT_QUESTIONS.length
      ? ASSESSMENT_QUESTIONS[session.currentIndex]
      : null;

  const personalReport = useMemo(() => {
    const target = session ?? savedPersonalSession;
    if (!target || view !== "personal_report") return null;
    return generateAssessmentReport(target);
  }, [session, savedPersonalSession, view]);

  const currentRiasecItem =
    riasecSession && riasecSession.currentIndex < RIASEC_ITEMS.length
      ? RIASEC_ITEMS[riasecSession.currentIndex]
      : null;

  const riasecReport = useMemo(() => {
    const target = riasecSession ?? savedRiasecSession;
    if (!target || view !== "riasec_report") return null;
    return calculateRiasecReport(target);
  }, [riasecSession, savedRiasecSession, view]);

  const currentSkillsQuestion =
    skillsSession && skillsSession.currentIndex < SKILLS_QUESTIONS.length
      ? SKILLS_QUESTIONS[skillsSession.currentIndex]
      : null;

  const currentValuesQuestion =
    valuesSession && valuesSession.currentIndex < VALUES_QUESTIONS.length
      ? VALUES_QUESTIONS[valuesSession.currentIndex]
      : null;

  const currentLearningQuestion =
    learningSession && learningSession.currentIndex < LEARNING_QUESTIONS.length
      ? LEARNING_QUESTIONS[learningSession.currentIndex]
      : null;

  const currentDreamsQuestion =
    dreamsSession && dreamsSession.currentIndex < DREAMS_QUESTIONS.length
      ? DREAMS_QUESTIONS[dreamsSession.currentIndex]
      : null;

  // Personal handlers
  const updatePersonalSession = (next: AssessmentSession) => {
    setSession(next);
    saveSession(next);
  };

  const handleSelectPersonalAnswer = (value: AnswerValue) => {
    if (!session || !currentQuestion) return;
    updatePersonalSession({
      ...session,
      answers: {
        ...session.answers,
        [currentQuestion.id]: value,
      },
    });
  };

  const goForwardPersonal = (answersOverride?: AssessmentSession["answers"]) => {
    if (!session) return;
    const nextAnswers = answersOverride ?? session.answers;
    const isLast = session.currentIndex >= ASSESSMENT_QUESTIONS.length - 1;

    if (isLast) {
      const completed: AssessmentSession = {
        ...session,
        answers: nextAnswers,
        completedAt: new Date().toISOString(),
      };
      updatePersonalSession(completed);
      navigateTo("personal_report");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    updatePersonalSession({
      ...session,
      answers: nextAnswers,
      currentIndex: session.currentIndex + 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSkipPersonal = () => {
    if (!session || !currentQuestion) return;
    const nextAnswers = {
      ...session.answers,
      [currentQuestion.id]: "SKIPPED" as const,
    };
    goForwardPersonal(nextAnswers);
  };

  const handleBackPersonal = () => {
    if (!session || session.currentIndex <= 0) return;
    updatePersonalSession({
      ...session,
      currentIndex: session.currentIndex - 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRestartPersonal = () => {
    clearSession();
    setSession(null);
    navigateTo("welcome");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // RIASEC handlers
  const handleOpenRiasec = () => {
    const base = savedRiasecSession ?? createNewRiasecSession();
    saveRiasecSession(base);
    setRiasecSession(base);
    navigateTo(base.completedAt ? "riasec_report" : "riasec");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateRiasecSession = (next: RiasecSession) => {
    setRiasecSession(next);
    saveRiasecSession(next);
  };

  const handleSelectRiasec = (rating: RiasecRating) => {
    if (!riasecSession || !currentRiasecItem) return;
    const nextAnswers = {
      ...riasecSession.answers,
      [currentRiasecItem.id]: rating,
    };
    const isLast = riasecSession.currentIndex >= RIASEC_ITEMS.length - 1;
    if (isLast) {
      updateRiasecSession({
        ...riasecSession,
        answers: nextAnswers,
        completedAt: new Date().toISOString(),
      });
      const allDone = Boolean(
        activeSkills?.completedAt &&
          activeValues?.completedAt &&
          activeLearning?.completedAt &&
          activeDreams?.completedAt
      );
      navigateTo(allDone ? "combined_report" : "riasec_report");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    updateRiasecSession({
      ...riasecSession,
      answers: nextAnswers,
      currentIndex: riasecSession.currentIndex + 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackRiasec = () => {
    if (!riasecSession || riasecSession.currentIndex <= 0) return;
    updateRiasecSession({
      ...riasecSession,
      currentIndex: riasecSession.currentIndex - 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleJumpRiasec = (index: number) => {
    if (!riasecSession) return;
    const clamped = Math.max(0, Math.min(RIASEC_ITEMS.length - 1, index));
    updateRiasecSession({
      ...riasecSession,
      currentIndex: clamped,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRestartRiasec = () => {
    clearRiasecSession();
    setRiasecSession(null);
    navigateTo("welcome");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Skills & Evidence handlers
  const handleOpenSkills = () => {
    const base = savedSkillsSession ?? createNewSkillsSession();
    saveSkillsSession(base);
    setSkillsSession(base);
    navigateTo(base.completedAt ? "skills_report" : "skills");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateSkillsSession = (next: SkillsSession) => {
    setSkillsSession(next);
    saveSkillsSession(next);
  };

  const handleChangeSkills = (answer: SkillsAnswer) => {
    if (!skillsSession || !currentSkillsQuestion) return;
    updateSkillsSession({
      ...skillsSession,
      answers: {
        ...skillsSession.answers,
        [currentSkillsQuestion.id]: answer,
      },
    });
  };

  const goForwardSkills = (answersOverride?: SkillsSession["answers"]) => {
    if (!skillsSession) return;
    const nextAnswers = answersOverride ?? skillsSession.answers;
    const isLast = skillsSession.currentIndex >= SKILLS_QUESTIONS.length - 1;
    if (isLast) {
      updateSkillsSession({
        ...skillsSession,
        answers: nextAnswers,
        completedAt: new Date().toISOString(),
      });
      const allDone = Boolean(
        activeRiasec?.completedAt &&
          activeValues?.completedAt &&
          activeLearning?.completedAt &&
          activeDreams?.completedAt
      );
      navigateTo(allDone ? "combined_report" : "skills_report");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    updateSkillsSession({
      ...skillsSession,
      answers: nextAnswers,
      currentIndex: skillsSession.currentIndex + 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSkipSkills = () => {
    if (!skillsSession || !currentSkillsQuestion) return;
    goForwardSkills({
      ...skillsSession.answers,
      [currentSkillsQuestion.id]: { skipped: true },
    });
  };

  const handleBackSkills = () => {
    if (!skillsSession || skillsSession.currentIndex <= 0) return;
    updateSkillsSession({
      ...skillsSession,
      currentIndex: skillsSession.currentIndex - 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRestartSkills = () => {
    clearSkillsSession();
    setSkillsSession(null);
    navigateTo("welcome");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Values Assessment handlers (Session 3)
  const handleOpenValues = () => {
    const base = savedValuesSession ?? {
      ...createNewSkillsSession(),
      referenceId: `VA-${new Date().getFullYear()}-${Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase()}`,
    };
    saveValuesSession(base);
    setValuesSession(base);
    navigateTo(base.completedAt ? "values_report" : "values");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateValuesSession = (next: SkillsSession) => {
    setValuesSession(next);
    saveValuesSession(next);
  };

  const handleChangeValues = (answer: SkillsAnswer) => {
    if (!valuesSession || !currentValuesQuestion) return;
    updateValuesSession({
      ...valuesSession,
      answers: {
        ...valuesSession.answers,
        [currentValuesQuestion.id]: answer,
      },
    });
  };

  const goForwardValues = (answersOverride?: SkillsSession["answers"]) => {
    if (!valuesSession) return;
    const nextAnswers = answersOverride ?? valuesSession.answers;
    const isLast = valuesSession.currentIndex >= VALUES_QUESTIONS.length - 1;
    if (isLast) {
      updateValuesSession({
        ...valuesSession,
        answers: nextAnswers,
        completedAt: new Date().toISOString(),
      });
      const allDone = Boolean(
        activeRiasec?.completedAt &&
          activeSkills?.completedAt &&
          activeLearning?.completedAt &&
          activeDreams?.completedAt
      );
      navigateTo(allDone ? "combined_report" : "values_report");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    updateValuesSession({
      ...valuesSession,
      answers: nextAnswers,
      currentIndex: valuesSession.currentIndex + 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSkipValues = () => {
    if (!valuesSession || !currentValuesQuestion) return;
    goForwardValues({
      ...valuesSession.answers,
      [currentValuesQuestion.id]: { skipped: true },
    });
  };

  const handleBackValues = () => {
    if (!valuesSession || valuesSession.currentIndex <= 0) return;
    updateValuesSession({
      ...valuesSession,
      currentIndex: valuesSession.currentIndex - 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRestartValues = () => {
    clearValuesSession();
    setValuesSession(null);
    navigateTo("welcome");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Learning Preferences handlers (Session 4)
  const handleOpenLearning = () => {
    const base = savedLearningSession ?? {
      ...createNewSkillsSession(),
      referenceId: `LP-${new Date().getFullYear()}-${Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase()}`,
    };
    saveLearningSession(base);
    setLearningSession(base);
    navigateTo(base.completedAt ? "learning_report" : "learning");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateLearningSession = (next: SkillsSession) => {
    setLearningSession(next);
    saveLearningSession(next);
  };

  const handleChangeLearning = (answer: SkillsAnswer) => {
    if (!learningSession || !currentLearningQuestion) return;
    updateLearningSession({
      ...learningSession,
      answers: {
        ...learningSession.answers,
        [currentLearningQuestion.id]: answer,
      },
    });
  };

  const goForwardLearning = (answersOverride?: SkillsSession["answers"]) => {
    if (!learningSession) return;
    const nextAnswers = answersOverride ?? learningSession.answers;
    const isLast = learningSession.currentIndex >= LEARNING_QUESTIONS.length - 1;
    if (isLast) {
      updateLearningSession({
        ...learningSession,
        answers: nextAnswers,
        completedAt: new Date().toISOString(),
      });
      const allDone = Boolean(
        activeRiasec?.completedAt &&
          activeSkills?.completedAt &&
          activeValues?.completedAt &&
          activeDreams?.completedAt
      );
      navigateTo(allDone ? "combined_report" : "learning_report");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    updateLearningSession({
      ...learningSession,
      answers: nextAnswers,
      currentIndex: learningSession.currentIndex + 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSkipLearning = () => {
    if (!learningSession || !currentLearningQuestion) return;
    goForwardLearning({
      ...learningSession.answers,
      [currentLearningQuestion.id]: { skipped: true },
    });
  };

  const handleBackLearning = () => {
    if (!learningSession || learningSession.currentIndex <= 0) return;
    updateLearningSession({
      ...learningSession,
      currentIndex: learningSession.currentIndex - 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRestartLearning = () => {
    clearLearningSession();
    setLearningSession(null);
    navigateTo("welcome");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Dreams & Goals handlers (Session 5)
  const handleOpenDreams = () => {
    const base = savedDreamsSession ?? {
      ...createNewSkillsSession(),
      referenceId: `DG-${new Date().getFullYear()}-${Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase()}`,
    };
    saveDreamsSession(base);
    setDreamsSession(base);
    navigateTo(base.completedAt ? "dreams_report" : "dreams");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateDreamsSession = (next: SkillsSession) => {
    setDreamsSession(next);
    saveDreamsSession(next);
  };

  const handleChangeDreams = (answer: SkillsAnswer) => {
    if (!dreamsSession || !currentDreamsQuestion) return;
    updateDreamsSession({
      ...dreamsSession,
      answers: {
        ...dreamsSession.answers,
        [currentDreamsQuestion.id]: answer,
      },
    });
  };

  const goForwardDreams = (answersOverride?: SkillsSession["answers"]) => {
    if (!dreamsSession) return;
    const nextAnswers = answersOverride ?? dreamsSession.answers;
    const isLast = dreamsSession.currentIndex >= DREAMS_QUESTIONS.length - 1;
    if (isLast) {
      updateDreamsSession({
        ...dreamsSession,
        answers: nextAnswers,
        completedAt: new Date().toISOString(),
      });
      const allDone = Boolean(
        activeRiasec?.completedAt &&
          activeSkills?.completedAt &&
          activeValues?.completedAt &&
          activeLearning?.completedAt
      );
      navigateTo(allDone ? "combined_report" : "dreams_report");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    updateDreamsSession({
      ...dreamsSession,
      answers: nextAnswers,
      currentIndex: dreamsSession.currentIndex + 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSkipDreams = () => {
    if (!dreamsSession || !currentDreamsQuestion) return;
    goForwardDreams({
      ...dreamsSession.answers,
      [currentDreamsQuestion.id]: { skipped: true },
    });
  };

  const handleBackDreams = () => {
    if (!dreamsSession || dreamsSession.currentIndex <= 0) return;
    updateDreamsSession({
      ...dreamsSession,
      currentIndex: dreamsSession.currentIndex - 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRestartDreams = () => {
    clearDreamsSession();
    setDreamsSession(null);
    navigateTo("welcome");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Module router
  const handleOpenModule = (moduleId: ModuleId) => {
    if (moduleId === "riasec") {
      handleOpenRiasec();
    } else if (moduleId === "skills") {
      handleOpenSkills();
    } else if (moduleId === "values") {
      handleOpenValues();
    } else if (moduleId === "learning") {
      handleOpenLearning();
    } else if (moduleId === "goals") {
      handleOpenDreams();
    }
  };

  const hasAnyReport = Boolean(
    activePersonal?.completedAt ||
      activeRiasec?.completedAt ||
      activeSkills?.completedAt ||
      activeValues?.completedAt ||
      activeLearning?.completedAt ||
      activeDreams?.completedAt
  );

  const handleOpenReport = () => {
    navigateTo("combined_report");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (view === "personal" && session && currentQuestion) {
    return (
      <QuestionScreen
        question={currentQuestion}
        currentIndex={session.currentIndex}
        totalQuestions={ASSESSMENT_QUESTIONS.length}
        answer={session.answers[currentQuestion.id]}
        onSelect={handleSelectPersonalAnswer}
        onBack={handleBackPersonal}
        onNext={() => goForwardPersonal()}
        onSkip={handleSkipPersonal}
        onExitHome={() => navigateTo("welcome")}
        isLast={session.currentIndex === ASSESSMENT_QUESTIONS.length - 1}
      />
    );
  }

  if (view === "personal_report" && (session ?? savedPersonalSession) && personalReport) {
    return (
      <ReportScreen
        session={(session ?? savedPersonalSession)!}
        report={personalReport}
        onRestart={handleRestartPersonal}
        onBackHome={() => navigateTo("welcome")}
      />
    );
  }

  if (view === "riasec" && riasecSession && currentRiasecItem) {
    return (
      <RiasecQuestionScreen
        item={currentRiasecItem}
        currentIndex={riasecSession.currentIndex}
        totalItems={RIASEC_ITEMS.length}
        answers={riasecSession.answers}
        onSelect={handleSelectRiasec}
        onBack={handleBackRiasec}
        onJumpTo={handleJumpRiasec}
        onExitToHome={() => navigateTo("welcome")}
        isFirst={riasecSession.currentIndex === 0}
      />
    );
  }

  if (view === "riasec_report" && (riasecSession ?? savedRiasecSession) && riasecReport) {
    return (
      <RiasecReportScreen
        session={(riasecSession ?? savedRiasecSession)!}
        report={riasecReport}
        onReviewAnswers={() => {
          setRiasecSession((riasecSession ?? savedRiasecSession)!);
          navigateTo("riasec");
        }}
        onRestart={handleRestartRiasec}
        onBackHome={() => navigateTo("welcome")}
      />
    );
  }

  if (view === "skills" && skillsSession && currentSkillsQuestion) {
    return (
      <SkillsQuestionScreen
        question={currentSkillsQuestion}
        currentIndex={skillsSession.currentIndex}
        totalQuestions={SKILLS_QUESTIONS.length}
        answer={skillsSession.answers[currentSkillsQuestion.id]}
        context={menteeContext}
        onChange={handleChangeSkills}
        onBack={handleBackSkills}
        onNext={() => goForwardSkills()}
        onSkip={handleSkipSkills}
        onExitHome={() => navigateTo("welcome")}
        isFirst={skillsSession.currentIndex === 0}
        isLast={skillsSession.currentIndex === SKILLS_QUESTIONS.length - 1}
      />
    );
  }

  if (view === "skills_report" && (skillsSession ?? savedSkillsSession)) {
    return (
      <SkillsReportScreen
        session={(skillsSession ?? savedSkillsSession)!}
        onEditAnswers={() => {
          setSkillsSession((skillsSession ?? savedSkillsSession)!);
          navigateTo("skills");
        }}
        onRestart={handleRestartSkills}
        onBackHome={() => navigateTo("welcome")}
      />
    );
  }

  if (view === "values" && valuesSession && currentValuesQuestion) {
    return (
      <SkillsQuestionScreen
        moduleLabel="Session 3 · Values Assessment"
        sessionPrefix="Session 3"
        accentBarClass="bg-indigo-600"
        accentTextClass="text-indigo-700"
        question={currentValuesQuestion}
        currentIndex={valuesSession.currentIndex}
        totalQuestions={VALUES_QUESTIONS.length}
        answer={valuesSession.answers[currentValuesQuestion.id]}
        context={menteeContext}
        onChange={handleChangeValues}
        onBack={handleBackValues}
        onNext={() => goForwardValues()}
        onSkip={handleSkipValues}
        onExitHome={() => navigateTo("welcome")}
        isFirst={valuesSession.currentIndex === 0}
        isLast={valuesSession.currentIndex === VALUES_QUESTIONS.length - 1}
      />
    );
  }

  if (view === "values_report" && (valuesSession ?? savedValuesSession)) {
    return (
      <SkillsReportScreen
        moduleTitle="Values Assessment"
        filePrefix="values-assessment"
        questions={VALUES_QUESTIONS}
        session={(valuesSession ?? savedValuesSession)!}
        onEditAnswers={() => {
          setValuesSession((valuesSession ?? savedValuesSession)!);
          navigateTo("values");
        }}
        onRestart={handleRestartValues}
        onBackHome={() => navigateTo("welcome")}
      />
    );
  }

  if (view === "learning" && learningSession && currentLearningQuestion) {
    return (
      <SkillsQuestionScreen
        moduleLabel="Session 4 · Learning Preferences"
        sessionPrefix="Session 4"
        accentBarClass="bg-amber-600"
        accentTextClass="text-amber-700"
        question={currentLearningQuestion}
        currentIndex={learningSession.currentIndex}
        totalQuestions={LEARNING_QUESTIONS.length}
        answer={learningSession.answers[currentLearningQuestion.id]}
        context={menteeContext}
        onChange={handleChangeLearning}
        onBack={handleBackLearning}
        onNext={() => goForwardLearning()}
        onSkip={handleSkipLearning}
        onExitHome={() => navigateTo("welcome")}
        isFirst={learningSession.currentIndex === 0}
        isLast={learningSession.currentIndex === LEARNING_QUESTIONS.length - 1}
      />
    );
  }

  if (view === "learning_report" && (learningSession ?? savedLearningSession)) {
    return (
      <SkillsReportScreen
        moduleTitle="Learning Preferences"
        filePrefix="learning-preferences"
        questions={LEARNING_QUESTIONS}
        session={(learningSession ?? savedLearningSession)!}
        onEditAnswers={() => {
          setLearningSession((learningSession ?? savedLearningSession)!);
          navigateTo("learning");
        }}
        onRestart={handleRestartLearning}
        onBackHome={() => navigateTo("welcome")}
      />
    );
  }

  if (view === "dreams" && dreamsSession && currentDreamsQuestion) {
    return (
      <SkillsQuestionScreen
        moduleLabel="Session 5 · Dreams & Goals"
        sessionPrefix="Session 5"
        accentBarClass="bg-rose-600"
        accentTextClass="text-rose-700"
        question={currentDreamsQuestion}
        currentIndex={dreamsSession.currentIndex}
        totalQuestions={DREAMS_QUESTIONS.length}
        answer={dreamsSession.answers[currentDreamsQuestion.id]}
        context={menteeContext}
        onChange={handleChangeDreams}
        onBack={handleBackDreams}
        onNext={() => goForwardDreams()}
        onSkip={handleSkipDreams}
        onExitHome={() => navigateTo("welcome")}
        isFirst={dreamsSession.currentIndex === 0}
        isLast={dreamsSession.currentIndex === DREAMS_QUESTIONS.length - 1}
      />
    );
  }

  if (view === "dreams_report" && (dreamsSession ?? savedDreamsSession)) {
    return (
      <SkillsReportScreen
        moduleTitle="Dreams & Goals"
        filePrefix="dreams-goals"
        questions={DREAMS_QUESTIONS}
        session={(dreamsSession ?? savedDreamsSession)!}
        onEditAnswers={() => {
          setDreamsSession((dreamsSession ?? savedDreamsSession)!);
          navigateTo("dreams");
        }}
        onRestart={handleRestartDreams}
        onBackHome={() => navigateTo("welcome")}
      />
    );
  }

  if (view === "landing") {
    return (
      <LandingHeroScreen
        onStartQuiz={() =>
          navigateTo(menteeProfile.name.trim() ? "welcome" : "details")
        }
      />
    );
  }

  if (view === "details") {
    return (
      <BeforeWeBeginScreen
        initialProfile={menteeProfile}
        onBack={() => navigateTo("landing")}
        onContinue={(profile: MenteeProfile) => {
          saveMenteeProfile(profile);
          navigateTo("welcome");
        }}
      />
    );
  }

  if (view === "combined_report") {
    const combinedData = buildCombinedReport({
      riasec: activeRiasec,
      skills: activeSkills,
      values: activeValues,
      learning: activeLearning,
      dreams: activeDreams,
    });
    return (
      <CombinedReportScreen
        menteeProfile={menteeProfile}
        data={combinedData}
        onBackHome={() => navigateTo("welcome")}
      />
    );
  }

  return (
    <WelcomeScreen
      menteeName={menteeProfile.name}
      onEditDetails={() => navigateTo("details")}
      completedModules={completedModules}
      onOpenModule={handleOpenModule}
      onOpenReport={handleOpenReport}
      hasAnyReport={hasAnyReport}
    />
  );
}
