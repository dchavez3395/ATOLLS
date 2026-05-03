import { describe, expect, it } from "vitest";
import { queryProducts } from "@/graphql/products";

describe("mock GraphQL products query", () => {
  it("searches, filters, sorts, and paginates products", () => {
    const result = queryProducts({
      search: "travel",
      category: "Travel",
      sort: "price",
      page: 1,
      pageSize: 2,
    });

    expect(result.items).toHaveLength(2);
    expect(result.total).toBeGreaterThanOrEqual(2);
    expect(result.items.every((product) => product.category === "Travel")).toBe(true);
    expect(result.items[0].price).toBeLessThanOrEqual(result.items[1].price);
  });
});
