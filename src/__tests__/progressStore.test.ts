import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import { multipleChoiceQuestions } from "@/data";
import { useProgressStore } from "@/stores/progress";

describe("progress store", () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it("records answers, completion, weak topics, and saved products", () => {
    const store = useProgressStore();
    const question = multipleChoiceQuestions[0];
    const wrongAnswer = (question.correctAnswerIndex + 1) % question.options.length;

    store.answerQuestion(question, wrongAnswer);
    store.toggleSavedProduct("p-1");

    expect(store.completedQuestionIds).toContain(question.id);
    expect(store.quizAnswers[question.id]).toBe(wrongAnswer);
    expect(store.weakAreas[0]).toEqual({ topic: question.topic, misses: 1 });
    expect(store.isSavedProduct("p-1")).toBe(true);
  });
});
