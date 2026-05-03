import type { LiveCaseChallenge } from "./types";

export const liveCaseChallenge: LiveCaseChallenge = {
  prompt: "Build a product discovery page for a shopping platform.",
  versions: [
    {
      label: "15-minute version",
      timeboxMinutes: 15,
      expectations: ["Render mocked products", "Support one search input", "Show loading, error, and empty states", "Use accessible product cards"],
    },
    {
      label: "30-minute version",
      timeboxMinutes: 30,
      expectations: ["Add category filtering", "Add sort by price or popularity", "Persist saved product IDs", "Write at least two focused tests"],
    },
    {
      label: "60-minute version",
      timeboxMinutes: 60,
      expectations: ["Add pagination", "Use a clean component/composable structure", "Mock Apollo-style query state", "Write at least four tests", "Explain tradeoffs and follow-ups"],
    },
  ],
  requirements: [
    "Fetch products from mocked GraphQL",
    "Show loading, error, and empty states",
    "Search by product name",
    "Filter by category",
    "Sort by price or popularity",
    "Paginate results",
    "Save or favorite products",
    "Use a responsive product grid",
    "Build accessible product cards",
    "Keep component structure clean",
    "Include at least four tests",
  ],
  evaluationRubric: [
    "Correctness: search, filter, sort, pagination, and saving behave consistently",
    "State modeling: query state, local UI state, and saved-product state have clear ownership",
    "Vue 3 fluency: Composition API, computed state, watchers, and lifecycle cleanup are used appropriately",
    "Testing: tests cover high-risk behavior without brittle selectors",
    "UX judgment: loading, error, empty, and mobile states feel trustworthy",
    "Communication: explains tradeoffs, scope decisions, and what would improve with more time",
  ],
  commonTraps: [
    "Mutating the source product array while sorting",
    "Using one loading boolean for initial load and background refetch without UI nuance",
    "Forgetting to reset pagination when filters change",
    "Making icon-only save buttons without accessible names",
    "Over-centralizing every filter input in Pinia",
    "Only testing the happy path",
    "Using arbitrary timeouts in async tests",
  ],
  modelArchitecture: [
    "ProductDiscoveryView owns route-level layout and composes feature pieces",
    "useProductsQuery exposes Apollo-like data, loading, error, refetch, and setVariables",
    "ProductFilterPanel emits typed search/category/sort updates",
    "ProductGrid renders loading, error, empty, and success states",
    "ProductCard receives a narrow product prop and emits save toggles",
    "useProgressStore or saved-products store persists favorite IDs",
    "Pure helpers handle filtering, sorting, pagination, and scoring so tests stay cheap",
  ],
  modelSolution: `type ProductQueryVariables = {
  search: string;
  category: string;
  sort: "price" | "popularity";
  page: number;
  pageSize: number;
};

const variables = reactive<ProductQueryVariables>({
  search: "",
  category: "all",
  sort: "popularity",
  page: 1,
  pageSize: 8,
});

watch(() => [variables.search, variables.category, variables.sort], () => {
  variables.page = 1;
});

const query = useProductsQuery(variables);
const progress = useProgressStore();

function toggleSaved(productId: string) {
  progress.toggleSavedProduct(productId);
}`,
  followUps: [
    "How would this change with real Apollo Client and generated GraphQL types?",
    "How would you handle stale requests when search changes quickly?",
    "What would you move into URL query parameters?",
    "How would you profile this grid with 1,500 products?",
    "What accessibility checks would you run before shipping?",
    "What would you do first if the backend added cursor pagination?",
  ],
  testTargets: [
    "Quiz-like helper test for filtering and sorting product results without source mutation",
    "Component test for loading, error, empty, and success rendering",
    "Interaction test for search/category/sort and pagination reset",
    "Pinia test for saved product toggling and localStorage persistence",
    "Accessibility-oriented product card test for button label and aria-pressed",
  ],
};
