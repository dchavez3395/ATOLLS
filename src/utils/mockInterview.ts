import { behavioralPack, codeExercises, multipleChoiceQuestions, scenarioQuestions } from "@/data";
import type { BehavioralPrompt, CodeExercise, MultipleChoiceQuestion, ScenarioQuestion, Topic } from "@/data";

export type MockInterviewSession = {
  id: string;
  multipleChoice: MultipleChoiceQuestion[];
  codeExercises: CodeExercise[];
  scenarios: ScenarioQuestion[];
  behavioral: BehavioralPrompt;
};

function seededRandom(seed: string) {
  let value = 0;
  for (let index = 0; index < seed.length; index += 1) {
    value = (value * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return () => {
    value = (1664525 * value + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

function shuffle<T>(items: T[], seed: string) {
  const random = seededRandom(seed);
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

export function createMockInterview(seed = new Date().toISOString()): MockInterviewSession {
  return {
    id: seed,
    multipleChoice: shuffle(multipleChoiceQuestions, `${seed}:mcq`).slice(0, 5),
    codeExercises: shuffle(codeExercises, `${seed}:code`).slice(0, 2),
    scenarios: shuffle(scenarioQuestions, `${seed}:scenario`).slice(0, 2),
    behavioral: shuffle(behavioralPack, `${seed}:behavioral`)[0],
  };
}

export function scoreMockInterview(session: MockInterviewSession, answers: Record<string, number>) {
  const correct = session.multipleChoice.filter((question) => answers[question.id] === question.correctAnswerIndex).length;
  return {
    correct,
    total: session.multipleChoice.length,
    percent: session.multipleChoice.length === 0 ? 0 : Math.round((correct / session.multipleChoice.length) * 100),
  };
}

export function weakTopicsForSession(session: MockInterviewSession, answers: Record<string, number>) {
  const misses = new Map<Topic, number>();

  for (const question of session.multipleChoice) {
    const answer = answers[question.id];
    if (answer !== undefined && answer !== question.correctAnswerIndex) {
      misses.set(question.topic, (misses.get(question.topic) ?? 0) + 1);
    }
  }

  for (const exercise of session.codeExercises) {
    misses.set(exercise.topic, (misses.get(exercise.topic) ?? 0) + 1);
  }

  for (const scenario of session.scenarios) {
    misses.set(scenario.topic, (misses.get(scenario.topic) ?? 0) + 1);
  }

  const behavioralTopic: Topic = session.behavioral.id.includes("migration") ? "vue-migration" : "behavioral";
  misses.set(behavioralTopic, (misses.get(behavioralTopic) ?? 0) + 1);

  return [...misses.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic));
}
