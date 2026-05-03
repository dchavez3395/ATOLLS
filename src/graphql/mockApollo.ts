import { fetchProducts, PRODUCTS_QUERY, type ProductQueryVariables } from "./products";

export type MockApolloQueryOptions = {
  query: string;
  variables?: Partial<ProductQueryVariables>;
  errorPolicy?: "none" | "all";
};

export const mockApolloClient = {
  async query(options: MockApolloQueryOptions) {
    if (options.query !== PRODUCTS_QUERY) {
      throw new Error("Mock Apollo only supports the Products query in this app");
    }

    try {
      const products = await fetchProducts(options.variables);
      return { data: { products }, errors: undefined };
    } catch (error) {
      if (options.errorPolicy === "all") {
        return {
          data: { products: null },
          errors: [error instanceof Error ? error : new Error("Unknown GraphQL error")],
        };
      }
      throw error;
    }
  },
};
