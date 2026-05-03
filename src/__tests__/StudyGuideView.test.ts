import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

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

describe("StudyGuideView", () => {
  afterEach(() => {
    Reflect.deleteProperty(window, "speechSynthesis");
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("sends only the clicked content block to speech synthesis", async () => {
    vi.resetModules();
    const { speak, cancel } = installSpeechMock();
    const { default: StudyGuideView } = await import("@/views/StudyGuideView.vue");
    const wrapper = mount(StudyGuideView);

    await wrapper.get('button[aria-label="Play Concise explanation audio"]').trigger("click");

    expect(cancel).not.toHaveBeenCalled();
    expect(speak).toHaveBeenCalledTimes(1);

    const utterance = speak.mock.calls[0][0] as MockSpeechSynthesisUtterance;
    expect(utterance.text).toContain("Concise explanation.");
    expect(utterance.text).toContain("Composition API is strongest");
    expect(utterance.text).not.toContain("Interview phrasing.");
    expect(utterance.text).not.toContain("Common mistakes.");
  });

  it("cancels active audio when the selected topic changes", async () => {
    vi.resetModules();
    const { cancel } = installSpeechMock();
    const { default: StudyGuideView } = await import("@/views/StudyGuideView.vue");
    const wrapper = mount(StudyGuideView);

    await wrapper.get('button[aria-label="Play Interview phrasing audio"]').trigger("click");
    expect(wrapper.find('button[aria-label="Stop Interview phrasing audio"]').exists()).toBe(true);

    const migrationButton = wrapper
      .findAll(".topic-nav button")
      .find((button) => button.text() === "Vue 2 to Vue 3 Migration");

    expect(migrationButton).toBeTruthy();
    await migrationButton!.trigger("click");

    expect(cancel).toHaveBeenCalledTimes(1);
    expect(wrapper.find('button[aria-label="Stop Interview phrasing audio"]').exists()).toBe(false);
  });
});
