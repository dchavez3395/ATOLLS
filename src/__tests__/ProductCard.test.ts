import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import ProductCard from "@/components/ProductCard.vue";
import { mockProducts } from "@/graphql/products";

describe("ProductCard", () => {
  it("has an accessible save button and emits toggle events", async () => {
    const product = mockProducts[0];
    const wrapper = mount(ProductCard, {
      props: {
        product,
        saved: false,
      },
    });

    const button = wrapper.get(`button[aria-label='Save ${product.name}']`);
    expect(button.attributes("aria-pressed")).toBe("false");

    await button.trigger("click");
    expect(wrapper.emitted("toggle-save")).toEqual([["p-1"]]);
  });
});
