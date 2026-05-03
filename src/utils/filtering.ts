import type { CodeExercise, Difficulty, MultipleChoiceQuestion, ScenarioQuestion, Topic } from "@/data";

export type FilterOptions = {
  topic: Topic | "all";
  difficulty: Difficulty | "all";
};

function matchesFilters(item: { topic: Topic; difficulty: Difficulty }, filters: FilterOptions) {
  const topicMatch = filters.topic === "all" || item.topic === filters.topic;
  const difficultyMatch = filters.difficulty === "all" || item.difficulty === filters.difficulty;
  return topicMatch && difficultyMatch;
}

export function filterMultipleChoiceQuestions(questions: MultipleChoiceQuestion[], filters: FilterOptions) {
  return questions.filter((question) => matchesFilters(question, filters));
}

export function filterCodeExercises(exercises: CodeExercise[], filters: FilterOptions) {
  return exercises.filter((exercise) => matchesFilters(exercise, filters));
}

export function filterScenarioQuestions(scenarios: ScenarioQuestion[], filters: FilterOptions) {
  return scenarios.filter((scenario) => matchesFilters(scenario, filters));
}

export function scoreAnswers(questions: MultipleChoiceQuestion[], answers: Record<string, number>) {
  const answered = questions.filter((question) => answers[question.id] !== undefined);
  const correct = answered.filter((question) => answers[question.id] === question.correctAnswerIndex);
  return {
    answered: answered.length,
    correct: correct.length,
    total: questions.length,
    percent: answered.length === 0 ? 0 : Math.round((correct.length / answered.length) * 100),
  };
}

export function summarizeWeakTopics(questions: MultipleChoiceQuestion[], answers: Record<string, number>) {
  const misses = new Map<Topic, number>();

  for (const question of questions) {
    const answer = answers[question.id];
    if (answer !== undefined && answer !== question.correctAnswerIndex) {
      misses.set(question.topic, (misses.get(question.topic) ?? 0) + 1);
    }
  }

  return [...misses.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic));
}
