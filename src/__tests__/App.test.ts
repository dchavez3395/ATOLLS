import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import App from "@/App.vue";

describe("App shell", () => {
  it("toggles the sidebar open and closed", async () => {
    const wrapper = mount(App, {
      global: {
        stubs: {
          RouterLink: {
            props: ["to"],
            template: "<a><slot /></a>",
          },
          RouterView: {
            template: "<main />",
          },
        },
      },
    });

    const toggle = wrapper.get('button[aria-label="Close sidebar"]');
    expect(toggle.attributes("aria-expanded")).toBe("true");
    expect(wrapper.classes()).not.toContain("sidebar-collapsed");

    await toggle.trigger("click");

    expect(wrapper.classes()).toContain("sidebar-collapsed");
    expect(wrapper.get('button[aria-label="Open sidebar"]').attributes("aria-expanded")).toBe("false");

    await wrapper.get('button[aria-label="Open sidebar"]').trigger("click");

    expect(wrapper.classes()).not.toContain("sidebar-collapsed");
    expect(wrapper.get('button[aria-label="Close sidebar"]').attributes("aria-expanded")).toBe("true");
  });
});
