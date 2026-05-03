import { describe, expect, it } from "vitest";
import { createMockInterview } from "@/utils/mockInterview";

describe("mock interview generation", () => {
  it("selects the required mix of prompts", () => {
    const session = createMockInterview("fixed-seed");

    expect(session.multipleChoice).toHaveLength(5);
    expect(session.codeExercises).toHaveLength(2);
    expect(session.scenarios).toHaveLength(2);
    expect(session.behavioral).toBeTruthy();
  });
});
