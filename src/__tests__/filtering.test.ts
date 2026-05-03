import { describe, expect, it } from "vitest";
import { multipleChoiceQuestions } from "@/data";
import { filterMultipleChoiceQuestions, scoreAnswers } from "@/utils/filtering";

describe("filtering and scoring", () => {
  it("filters multiple-choice questions by topic and difficulty", () => {
    const results = filterMultipleChoiceQuestions(multipleChoiceQuestions, {
      topic: "graphql-apollo",
      difficulty: "senior",
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results.every((question) => question.topic === "graphql-apollo")).toBe(true);
    expect(results.every((question) => question.difficulty === "senior")).toBe(true);
  });

  it("scores answered questions by correct answer index", () => {
    const questions = multipleChoiceQuestions.slice(0, 2);
    const score = scoreAnswers(questions, {
      [questions[0].id]: questions[0].correctAnswerIndex,
      [questions[1].id]: (questions[1].correctAnswerIndex + 1) % questions[1].options.length,
    });

    expect(score).toEqual({ answered: 2, correct: 1, total: 2, percent: 50 });
  });
});
