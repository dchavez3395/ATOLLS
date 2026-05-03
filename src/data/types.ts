export type Difficulty = "junior" | "mid" | "senior";

export type Topic =
  | "vue-composition-api"
  | "vue-migration"
  | "vite-webpack"
  | "typescript-javascript"
  | "graphql-apollo"
  | "pinia-state"
  | "testing"
  | "browser-performance"
  | "css-responsive"
  | "frontend-architecture"
  | "ui-ux"
  | "git-cicd"
  | "behavioral";

export type MultipleChoiceQuestion = {
  id: string;
  topic: Topic;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  commonMistakes: string[];
  interviewSignal: string;
};

export type CodeExercise = {
  id: string;
  topic: Topic;
  difficulty: Difficulty;
  title: string;
  prompt: string;
  starterCode: string;
  expectedSolution: string;
  hints: string[];
  evaluationCriteria: string[];
  explanation: string;
  commonMistakes: string[];
  interviewerFollowUps: string[];
};

export type ScenarioQuestion = {
  id: string;
  topic: Topic;
  difficulty: Difficulty;
  prompt: string;
  strongAnswer: string;
  weakAnswer: string;
  followUps: string[];
  evaluationCriteria: string[];
};

export type BehavioralPrompt = {
  id: string;
  title: string;
  prompt: string;
  starAnswer: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  followUps: string[];
  interviewSignal: string;
};

export type StudyGuideSection = {
  topic: Topic;
  title: string;
  conciseExplanation: string;
  interviewPhrasing: string;
  codeExample: string;
  commonMistakes: string[];
  interviewerLooksFor: string[];
};

export type LiveCaseChallenge = {
  prompt: string;
  versions: Array<{
    label: string;
    timeboxMinutes: number;
    expectations: string[];
  }>;
  requirements: string[];
  evaluationRubric: string[];
  commonTraps: string[];
  modelArchitecture: string[];
  modelSolution: string;
  followUps: string[];
  testTargets: string[];
};

export type TopicMeta = {
  id: Topic;
  label: string;
  shortLabel: string;
  accent: string;
};
