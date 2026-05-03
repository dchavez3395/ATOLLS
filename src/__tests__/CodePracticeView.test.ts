import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import CodePracticeView from "@/views/CodePracticeView.vue";

describe("CodePracticeView", () => {
  it("renders a code exercise with starter code, criteria, and revealable solution", async () => {
    const wrapper = mount(CodePracticeView);

    expect(wrapper.text()).toContain("Convert Options API Product Loader");
    expect(wrapper.text()).toContain("Starter code");
    expect(wrapper.text()).toContain("Evaluation criteria");

    const revealButton = wrapper.findAll("button").find((button) => button.text() === "Reveal solution");
    expect(revealButton).toBeTruthy();
    await revealButton!.trigger("click");
    expect(wrapper.text()).toContain("Expected solution");
  });
});
