import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import QuizView from "@/views/QuizView.vue";

class MockSpeechSynthesisUtterance {
  text: string;
  rate = 1;
  pitch = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

function installSpeechMock() {
  const speak = vi.fn();
  const cancel = vi.fn();

  vi.stubGlobal("SpeechSynthesisUtterance", MockSpeechSynthesisUtterance);
  Object.defineProperty(window, "speechSynthesis", {
    value: { speak, cancel },
    configurable: true,
  });

  return { speak, cancel };
}

describe("QuizView", () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  afterEach(() => {
    Reflect.deleteProperty(window, "speechSynthesis");
    vi.unstubAllGlobals();
  });

  it("records an answer selection and can reveal the explanation", async () => {
    const wrapper = mount(QuizView, {
      global: {
        plugins: [createPinia()],
      },
    });

    const firstOption = wrapper.get(".options button");
    await firstOption.trigger("click");
    expect(firstOption.attributes("aria-pressed")).toBe("true");

    const revealButton = wrapper.findAll("button").find((button) => button.text() === "Reveal answer");
    expect(revealButton).toBeTruthy();
    await revealButton!.trigger("click");
    expect(wrapper.text()).toContain("Explanation");
  });

  it("uses compact pagination instead of rendering every quiz number", async () => {
    const wrapper = mount(QuizView, {
      global: {
        plugins: [createPinia()],
      },
    });

    expect(wrapper.get(".pager-summary").text()).toBe("Question 1 of 120");
    expect(wrapper.findAll(".page-number")).toHaveLength(7);
    expect(wrapper.findAll(".pager-gap")).toHaveLength(1);

    const lastPageButton = wrapper.get('button[aria-label="Go to question 120"]');
    await lastPageButton.trigger("click");

    expect(wrapper.get(".pager-summary").text()).toBe("Question 120 of 120");
    expect(wrapper.get('button[aria-label="Go to question 120"]').attributes("aria-current")).toBe("page");
  });

  it("speaks only the clicked quiz section", async () => {
    const { speak, cancel } = installSpeechMock();
    const wrapper = mount(QuizView, {
      global: {
        plugins: [createPinia()],
      },
    });

    await wrapper.get('button[aria-label="Play question audio"]').trigger("click");

    expect(cancel).not.toHaveBeenCalled();
    expect(speak).toHaveBeenCalledTimes(1);

    const promptUtterance = speak.mock.calls[0][0] as MockSpeechSynthesisUtterance;
    expect(promptUtterance.text).toContain("Question.");
    expect(promptUtterance.text).toContain("A composable returns shopping filters");
    expect(promptUtterance.text).not.toContain("Answer choices.");

    await wrapper.get('button[aria-label="Play answer choices audio"]').trigger("click");

    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(2);

    const choicesUtterance = speak.mock.calls[1][0] as MockSpeechSynthesisUtterance;
    expect(choicesUtterance.text).toContain("Answer choices.");
    expect(choicesUtterance.text).toContain("A. One large reactive object");
    expect(choicesUtterance.text).not.toContain("Question.");
  });
});
