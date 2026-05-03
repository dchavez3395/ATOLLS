import { computed, ref, watch } from "vue";
import { defineStore } from "pinia";
import { multipleChoiceQuestions, topics } from "@/data";
import type { MultipleChoiceQuestion, Topic } from "@/data";

type StoredProgress = {
  completedQuestionIds: string[];
  quizAnswers: Record<string, number>;
  weakTopicMisses: Partial<Record<Topic, number>>;
  savedProductIds: string[];
  mockInterviewScores: Array<{ id: string; score: number; total: number; date: string }>;
};

const STORAGE_KEY = "atolls-interview-progress";

const emptyProgress: StoredProgress = {
  completedQuestionIds: [],
  quizAnswers: {},
  weakTopicMisses: {},
  savedProductIds: [],
  mockInterviewScores: [],
};

function isTopic(value: string): value is Topic {
  return topics.some((topic) => topic.id === value);
}

function uniqueStrings(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === "string"))] : [];
}

function readProgress(): StoredProgress {
  if (typeof localStorage === "undefined") return emptyProgress;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress;
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    const weakTopicMisses: Partial<Record<Topic, number>> = {};

    if (parsed.weakTopicMisses && typeof parsed.weakTopicMisses === "object") {
      for (const [topic, misses] of Object.entries(parsed.weakTopicMisses)) {
        if (isTopic(topic) && typeof misses === "number" && Number.isFinite(misses)) {
          weakTopicMisses[topic] = misses;
        }
      }
    }

    return {
      completedQuestionIds: uniqueStrings(parsed.completedQuestionIds),
      quizAnswers: parsed.quizAnswers && typeof parsed.quizAnswers === "object" ? parsed.quizAnswers : {},
      weakTopicMisses,
      savedProductIds: uniqueStrings(parsed.savedProductIds),
      mockInterviewScores: Array.isArray(parsed.mockInterviewScores) ? parsed.mockInterviewScores.slice(0, 20) : [],
    };
  } catch {
    return emptyProgress;
  }
}

function persistProgress(progress: StoredProgress) {
  if (typeof localStorage === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Progress remains usable in-memory if persistence is unavailable.
  }
}

export const useProgressStore = defineStore("progress", () => {
  const stored = readProgress();
  const completedQuestionIds = ref<string[]>(stored.completedQuestionIds);
  const quizAnswers = ref<Record<string, number>>(stored.quizAnswers);
  const weakTopicMisses = ref<Partial<Record<Topic, number>>>(stored.weakTopicMisses);
  const savedProductIds = ref<string[]>(stored.savedProductIds);
  const mockInterviewScores = ref(stored.mockInterviewScores);

  const completedCount = computed(() => completedQuestionIds.value.length);
  const savedProductCount = computed(() => savedProductIds.value.length);
  const weakAreas = computed(() =>
    Object.entries(weakTopicMisses.value)
      .map(([topic, misses]) => ({ topic: topic as Topic, misses: Number(misses) }))
      .filter((area) => area.misses > 0)
      .sort((a, b) => b.misses - a.misses || a.topic.localeCompare(b.topic)),
  );
  const recommendedTopic = computed<Topic>(() => {
    const weakest = weakAreas.value[0]?.topic;
    if (weakest) return weakest;

    const completionByTopic = new Map<Topic, { total: number; completed: number }>();
    for (const question of multipleChoiceQuestions) {
      const current = completionByTopic.get(question.topic) ?? { total: 0, completed: 0 };
      current.total += 1;
      if (completedQuestionIds.value.includes(question.id)) current.completed += 1;
      completionByTopic.set(question.topic, current);
    }

    return [...completionByTopic.entries()].sort(([, a], [, b]) => a.completed / a.total - b.completed / b.total)[0]?.[0] ?? "vue-composition-api";
  });

  function persist() {
    persistProgress({
      completedQuestionIds: completedQuestionIds.value,
      quizAnswers: quizAnswers.value,
      weakTopicMisses: weakTopicMisses.value,
      savedProductIds: savedProductIds.value,
      mockInterviewScores: mockInterviewScores.value,
    });
  }

  function markCompleted(questionId: string) {
    if (!completedQuestionIds.value.includes(questionId)) {
      completedQuestionIds.value = [...completedQuestionIds.value, questionId];
    }
  }

  function answerQuestion(question: MultipleChoiceQuestion, answerIndex: number) {
    quizAnswers.value = { ...quizAnswers.value, [question.id]: answerIndex };
    markCompleted(question.id);

    if (answerIndex !== question.correctAnswerIndex) {
      weakTopicMisses.value = {
        ...weakTopicMisses.value,
        [question.topic]: (weakTopicMisses.value[question.topic] ?? 0) + 1,
      };
    }
  }

  function toggleSavedProduct(productId: string) {
    savedProductIds.value = savedProductIds.value.includes(productId)
      ? savedProductIds.value.filter((id) => id !== productId)
      : [...savedProductIds.value, productId];
  }

  function isSavedProduct(productId: string) {
    return savedProductIds.value.includes(productId);
  }

  function recordMockInterview(score: number, total: number) {
    mockInterviewScores.value = [
      { id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()), score, total, date: new Date().toISOString() },
      ...mockInterviewScores.value,
    ].slice(0, 20);
  }

  function resetProgress() {
    completedQuestionIds.value = [];
    quizAnswers.value = {};
    weakTopicMisses.value = {};
    savedProductIds.value = [];
    mockInterviewScores.value = [];
  }

  watch([completedQuestionIds, quizAnswers, weakTopicMisses, savedProductIds, mockInterviewScores], persist, { deep: true });

  return {
    completedQuestionIds,
    quizAnswers,
    weakTopicMisses,
    savedProductIds,
    mockInterviewScores,
    completedCount,
    savedProductCount,
    weakAreas,
    recommendedTopic,
    answerQuestion,
    isSavedProduct,
    markCompleted,
    recordMockInterview,
    resetProgress,
    toggleSavedProduct,
  };
});
