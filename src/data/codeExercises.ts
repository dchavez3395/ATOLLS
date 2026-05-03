import type { CodeExercise } from "./types";

export const codeExercises: CodeExercise[] = [
  {
    id: "code-vue-migration-1",
    topic: "vue-migration",
    difficulty: "mid",
    title: "Convert Options API Product Loader",
    prompt: "Convert this Vue 2-style product loader to Vue 3 Composition API using script setup. Preserve loading, error, and product-fetching behavior, and keep the template state easy to test.",
    starterCode: `<script>
export default {
  props: { category: String },
  data() {
    return { products: [], loading: false, error: null }
  },
  watch: {
    category: {
      immediate: true,
      handler() { this.fetchProducts() }
    }
  },
  methods: {
    async fetchProducts() {
      this.loading = true
      this.error = null
      try {
        this.products = await this.$api.products({ category: this.category })
      } catch (error) {
        this.error = error
      } finally {
        this.loading = false
      }
    }
  }
}
</script>`,
    expectedSolution: `<script setup lang="ts">
import { ref, watch } from "vue";
import { fetchProducts } from "@/graphql/products";
import type { Product } from "@/graphql/products";

const props = defineProps<{ category: string }>();
const products = ref<Product[]>([]);
const loading = ref(false);
const error = ref<Error | null>(null);
let requestId = 0;

async function loadProducts() {
  const currentRequest = ++requestId;
  loading.value = true;
  error.value = null;
  try {
    const result = await fetchProducts({ category: props.category, page: 1, pageSize: 12 });
    if (currentRequest === requestId) products.value = result.items;
  } catch (cause) {
    if (currentRequest === requestId) error.value = cause instanceof Error ? cause : new Error("Unable to load products");
  } finally {
    if (currentRequest === requestId) loading.value = false;
  }
}

watch(() => props.category, loadProducts, { immediate: true });
</script>`,
    hints: ["Replace this.* access with lexical refs.", "Use a watch on props.category.", "Guard against stale async responses if the category changes quickly."],
    evaluationCriteria: ["uses ref for async state", "does not use this", "handles loading and error in finally/catch", "does not allow stale responses to win", "keeps query logic importable for tests"],
    explanation: "The migrated component uses refs and a prop watcher. A request id avoids late responses overwriting newer category results, which matters in filter-heavy product pages.",
    commonMistakes: ["Leaving this.$api in setup code", "Forgetting .value in script", "No stale-response guard", "Clearing products before every refetch and causing avoidable flicker"],
    interviewerFollowUps: ["How would you extract this into a composable?", "When would you keep data local instead of using Pinia?", "How would you test the stale-response guard?"],
  },
  {
    id: "code-composable-2",
    topic: "vue-composition-api",
    difficulty: "mid",
    title: "Refactor Fetch Logic Into a Composable",
    prompt: "Two routes duplicate product query state. Extract a useProductSearch composable that accepts reactive query inputs and returns data, loading, error, and refetch.",
    starterCode: `const products = ref([]);
const loading = ref(false);
const error = ref(null);

async function load() {
  loading.value = true;
  try {
    products.value = await api.search(search.value, category.value);
  } finally {
    loading.value = false;
  }
}`,
    expectedSolution: `import { readonly, ref, watch, type Ref } from "vue";

export function useProductSearch(search: Ref<string>, category: Ref<string>) {
  const products = ref<Product[]>([]);
  const loading = ref(false);
  const error = ref<Error | null>(null);
  let requestToken = 0;

  async function refetch() {
    const token = ++requestToken;
    loading.value = true;
    error.value = null;
    try {
      const result = await searchProducts({ search: search.value, category: category.value });
      if (token === requestToken) products.value = result;
    } catch (cause) {
      if (token === requestToken) error.value = normalizeError(cause);
    } finally {
      if (token === requestToken) loading.value = false;
    }
  }

  watch([search, category], refetch, { immediate: true });

  return { products: readonly(products), loading: readonly(loading), error: readonly(error), refetch };
}`,
    hints: ["Accept refs instead of raw values if callers own query state.", "Return readonly state and named mutation functions.", "Normalize errors at the boundary."],
    evaluationCriteria: ["reactive inputs trigger reloads", "state ownership is clear", "errors are surfaced", "stale responses are ignored", "composable is testable without a route"],
    explanation: "The composable owns data-fetching side effects while callers own query controls. Returning readonly state prevents accidental external mutation.",
    commonMistakes: ["Accepting raw values and losing updates", "Returning writable internals", "Duplicating error normalization in every component"],
    interviewerFollowUps: ["How would you add cancellation with AbortController?", "How would Apollo change this API?", "What should happen during background refetch?"],
  },
  {
    id: "code-composable-3",
    topic: "vue-composition-api",
    difficulty: "mid",
    title: "Build useDebouncedRef",
    prompt: "Build a useDebouncedRef composable for product search input. It should expose source and debounced refs and clean up timers on unmount.",
    starterCode: `export function useDebouncedRef(initialValue, delay) {
  // implement
}`,
    expectedSolution: `import { onUnmounted, ref, watch, type Ref } from "vue";

export function useDebouncedRef<T>(initialValue: T, delay = 250): { source: Ref<T>; debounced: Ref<T> } {
  const source = ref(initialValue) as Ref<T>;
  const debounced = ref(initialValue) as Ref<T>;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  watch(source, (value) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      debounced.value = value;
    }, delay);
  });

  onUnmounted(() => {
    if (timeoutId) clearTimeout(timeoutId);
  });

  return { source, debounced };
}`,
    hints: ["The immediate input and debounced value are different refs.", "Clear old timers before starting new ones.", "Clean up on unmount to avoid late writes."],
    evaluationCriteria: ["generic value type", "timer cleanup", "source updates immediately", "debounced updates after delay", "works in component scope"],
    explanation: "Search UI often needs immediate input rendering but delayed network variables. The composable separates those two concerns.",
    commonMistakes: ["Debouncing the DOM input itself", "Leaking timers", "Using a module-scope timer shared across components"],
    interviewerFollowUps: ["How would you test this with fake timers?", "How would you expose a flush method?", "What changes for async search promises?"],
  },
  {
    id: "code-pagination-4",
    topic: "frontend-architecture",
    difficulty: "mid",
    title: "Build usePagination",
    prompt: "Create a reusable usePagination composable for local exercise lists. It should clamp invalid pages and reset when filters change.",
    starterCode: `const page = ref(1);
const pageSize = 10;
const visible = computed(() => items.value.slice((page.value - 1) * pageSize, page.value * pageSize));`,
    expectedSolution: `import { computed, ref, watch, type Ref } from "vue";

export function usePagination<T>(items: Ref<T[]>, pageSize = 10, resetKeys: Ref<unknown>[] = []) {
  const page = ref(1);
  const totalPages = computed(() => Math.max(1, Math.ceil(items.value.length / pageSize)));
  const currentPage = computed(() => Math.min(page.value, totalPages.value));
  const pageItems = computed(() => {
    const start = (currentPage.value - 1) * pageSize;
    return items.value.slice(start, start + pageSize);
  });

  function goToPage(nextPage: number) {
    page.value = Math.min(Math.max(1, nextPage), totalPages.value);
  }

  watch([items, ...resetKeys], () => goToPage(1));

  return { page: currentPage, totalPages, pageItems, goToPage };
}`,
    hints: ["Expose a command for page changes.", "Clamp page numbers.", "Filter changes should not leave the user stranded on an empty later page."],
    evaluationCriteria: ["clamps page range", "uses computed for visible items", "resets on filter input changes", "is generic", "does not mutate items"],
    explanation: "A pagination composable prevents repeated off-by-one and stale-page bugs across quiz, code, and live-case screens.",
    commonMistakes: ["Allowing page 0", "Leaving page 9 selected after filters return one page", "Sorting or mutating source items in the composable"],
    interviewerFollowUps: ["How would cursor pagination differ?", "Should page be synced to URL query?", "How would you test page reset behavior?"],
  },
  {
    id: "code-pinia-5",
    topic: "pinia-state",
    difficulty: "mid",
    title: "Implement Saved Products Store",
    prompt: "Create a Pinia store for saved products. It should toggle saved IDs, answer isSaved checks, persist to localStorage, and fail gracefully if storage throws.",
    starterCode: `export const useSavedProductsStore = defineStore("savedProducts", () => {
  const savedIds = ref([]);
  return { savedIds };
});`,
    expectedSolution: `import { computed, ref, watch } from "vue";
import { defineStore } from "pinia";

const STORAGE_KEY = "atolls:saved-products";

function readSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export const useSavedProductsStore = defineStore("savedProducts", () => {
  const savedIds = ref<string[]>(readSavedIds());
  const savedCount = computed(() => savedIds.value.length);

  function isSaved(productId: string) {
    return savedIds.value.includes(productId);
  }

  function toggleSaved(productId: string) {
    savedIds.value = isSaved(productId)
      ? savedIds.value.filter((id) => id !== productId)
      : [...savedIds.value, productId];
  }

  watch(savedIds, (ids) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // UI should keep working even if persistence is unavailable.
    }
  }, { deep: true });

  return { savedIds, savedCount, isSaved, toggleSaved };
});`,
    hints: ["Use a Set internally only if you still serialize safely.", "Guard localStorage access.", "Expose intentful actions."],
    evaluationCriteria: ["typed IDs", "deduplicates saved products", "has isSaved API", "persists safely", "does not store product objects unnecessarily"],
    explanation: "Saved products are durable cross-route state. The store keeps a small API and avoids coupling components to persistence details.",
    commonMistakes: ["Persisting full products with stale prices", "No storage error handling", "Mutating arrays from components directly"],
    interviewerFollowUps: ["How would cross-tab sync work?", "What changes if auth-backed saved products exist?", "How would you test storage failure?"],
  },
  {
    id: "code-pinia-test-6",
    topic: "testing",
    difficulty: "mid",
    title: "Test a Pinia Store",
    prompt: "Write a Vitest test for the saved products store that verifies toggling, isSaved, and localStorage persistence.",
    starterCode: `describe("saved products", () => {
  it("toggles products", () => {
    // implement
  });
});`,
    expectedSolution: `import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSavedProductsStore } from "@/stores/savedProducts";

describe("saved products", () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it("toggles products and persists IDs", async () => {
    const store = useSavedProductsStore();
    const setItem = vi.spyOn(Storage.prototype, "setItem");

    store.toggleSaved("p-1");
    expect(store.isSaved("p-1")).toBe(true);
    expect(store.savedCount).toBe(1);
    expect(setItem).toHaveBeenCalledWith("atolls:saved-products", JSON.stringify(["p-1"]));

    store.toggleSaved("p-1");
    expect(store.isSaved("p-1")).toBe(false);
  });
});`,
    hints: ["Use setActivePinia(createPinia()).", "Reset storage between tests.", "Assert behavior through the public API."],
    evaluationCriteria: ["fresh Pinia per test", "no app mount required", "storage isolated", "tests store API", "does not inspect private implementation"],
    explanation: "Store tests should be fast and focused. They should not need a route component to verify state transitions.",
    commonMistakes: ["Reusing one store across cases", "Depending on real stored data", "Testing private refs instead of actions/getters"],
    interviewerFollowUps: ["How would you test a storage exception?", "How would a persistence plugin change setup?", "What belongs in component tests instead?"],
  },
  {
    id: "code-graphql-test-7",
    topic: "testing",
    difficulty: "senior",
    title: "Mock a GraphQL Query in a Component Test",
    prompt: "A ProductGrid uses useProductsQuery. Show how to mock loading, success, and error states without contacting a backend.",
    starterCode: `vi.mock("@/graphql/useProductsQuery", () => ({
  useProductsQuery: () => ({})
}));`,
    expectedSolution: `import { ref } from "vue";
import { mount } from "@vue/test-utils";
import ProductGrid from "@/components/ProductGrid.vue";

const queryState = {
  loading: ref(false),
  error: ref<Error | null>(null),
  data: ref({ items: [], total: 0 }),
  refetch: vi.fn(),
};

vi.mock("@/graphql/useProductsQuery", () => ({
  useProductsQuery: () => queryState,
}));

it("renders products from the mocked query", () => {
  queryState.data.value = { items: [{ id: "p-1", name: "Travel Hoodie", price: 64 }], total: 1 };
  const wrapper = mount(ProductGrid);
  expect(wrapper.text()).toContain("Travel Hoodie");
});`,
    hints: ["Mock the composable boundary, not fetch.", "Expose reactive refs so the component sees updates.", "Use separate tests for loading/error/empty."],
    evaluationCriteria: ["no network dependency", "mock shape matches composable", "covers non-happy states", "asserts rendered UI", "does not mock the component under test"],
    explanation: "Mocking the composable creates a realistic test seam for Apollo-like state while keeping the component test deterministic.",
    commonMistakes: ["Returning plain non-reactive data", "Only testing success", "Mocking implementation details below the seam"],
    interviewerFollowUps: ["How would you test refetch?", "When would you prefer MSW-style tests?", "How do you avoid mock drift?"],
  },
  {
    id: "code-states-8",
    topic: "ui-ux",
    difficulty: "junior",
    title: "Handle Loading Error Empty States",
    prompt: "Implement template logic for a product list so loading, error, empty, and success states are distinct and recoverable.",
    starterCode: `<template>
  <section>
    <ProductCard v-for="product in products" :key="product.id" :product="product" />
  </section>
</template>`,
    expectedSolution: `<template>
  <section aria-live="polite">
    <p v-if="loading && products.length === 0">Loading products...</p>
    <div v-else-if="error" role="alert">
      <p>Products could not be loaded.</p>
      <button type="button" @click="refetch">Try again</button>
    </div>
    <div v-else-if="products.length === 0">
      <p>No products match these filters.</p>
      <button type="button" @click="resetFilters">Reset filters</button>
    </div>
    <div v-else class="grid">
      <ProductCard v-for="product in products" :key="product.id" :product="product" />
    </div>
  </section>
</template>`,
    hints: ["Do not use one message for every non-success state.", "Initial loading differs from background refetch.", "Errors need a recovery action."],
    evaluationCriteria: ["distinct states", "accessible alert for error", "empty state reset path", "stable product rendering", "does not blank cached data unnecessarily"],
    explanation: "Shopping UIs build trust by telling users whether the system is working, found no matches, or failed.",
    commonMistakes: ["Showing empty on network failure", "No retry button", "Replacing cached products with a spinner for every refetch"],
    interviewerFollowUps: ["How would you handle partial data?", "How would aria-live be tuned?", "When would you use skeletons?"],
  },
  {
    id: "code-cursor-9",
    topic: "graphql-apollo",
    difficulty: "senior",
    title: "Implement Cursor Pagination",
    prompt: "Implement cursor-based pagination state for a product connection. Reset the cursor when filters change and append only compatible pages.",
    starterCode: `const cursor = ref(null);
async function loadMore() {
  const result = await query({ after: cursor.value });
  products.value.push(...result.edges.map(edge => edge.node));
}`,
    expectedSolution: `const products = ref<Product[]>([]);
const after = ref<string | null>(null);
const hasNextPage = ref(false);

async function loadPage(mode: "reset" | "append" = "reset") {
  const result = await queryProducts({
    search: search.value,
    category: category.value,
    after: mode === "append" ? after.value : null,
    first: 12,
  });

  const nextItems = result.edges.map((edge) => edge.node);
  products.value = mode === "append" ? [...products.value, ...nextItems] : nextItems;
  after.value = result.pageInfo.endCursor;
  hasNextPage.value = result.pageInfo.hasNextPage;
}

watch([search, category], () => loadPage("reset"), { immediate: true });

async function loadMore() {
  if (hasNextPage.value) await loadPage("append");
}`,
    hints: ["A cursor is tied to the active filter/sort variables.", "Reset when those variables change.", "Append immutably to avoid accidental source mutation."],
    evaluationCriteria: ["uses pageInfo", "resets on filter changes", "guards hasNextPage", "does not mix incompatible cursors", "keeps loading/error handling in real implementation"],
    explanation: "Cursor pagination is connection-based. Old cursors are invalid once search, category, or sort variables change.",
    commonMistakes: ["Reusing cursors after filter changes", "Using page numbers with cursor APIs", "Appending duplicate edges without identity checks"],
    interviewerFollowUps: ["How would Apollo field policies merge this?", "How would you prevent duplicate nodes?", "How would URL state represent pagination?"],
  },
  {
    id: "code-filter-panel-10",
    topic: "css-responsive",
    difficulty: "mid",
    title: "Implement Product Filter Panel",
    prompt: "Build a filter panel API for category and sort controls that is accessible and emits typed updates.",
    starterCode: `<button v-for="category in categories" @click="$emit('category', category)">
  {{ category }}
</button>`,
    expectedSolution: `<script setup lang="ts">
const props = defineProps<{
  categories: string[];
  selectedCategory: string;
  sort: "price" | "popularity";
}>();

const emit = defineEmits<{
  "update:category": [value: string];
  "update:sort": [value: "price" | "popularity"];
  reset: [];
}>();
</script>

<template>
  <fieldset>
    <legend>Category</legend>
    <label v-for="category in props.categories" :key="category">
      <input
        type="radio"
        name="category"
        :checked="category === props.selectedCategory"
        @change="emit('update:category', category)"
      />
      {{ category }}
    </label>
  </fieldset>
  <label>
    Sort
    <select :value="props.sort" @change="emit('update:sort', ($event.target as HTMLSelectElement).value as 'price' | 'popularity')">
      <option value="popularity">Popularity</option>
      <option value="price">Price</option>
    </select>
  </label>
  <button type="button" @click="emit('reset')">Reset filters</button>
</template>`,
    hints: ["Use semantic form controls where possible.", "Type emitted values.", "Expose reset as an explicit command."],
    evaluationCriteria: ["radio/select semantics", "typed emits", "selected state visible", "reset path", "works on keyboard and touch"],
    explanation: "Filter controls are forms. Native controls give keyboard behavior, names, and state without reimplementing accessibility.",
    commonMistakes: ["Clickable div filters", "Icon-only controls", "Stringly typed emits accepted everywhere"],
    interviewerFollowUps: ["How would this become a mobile drawer?", "How would selected filters appear above the grid?", "How would you test keyboard behavior?"],
  },
  {
    id: "code-slow-computed-11",
    topic: "browser-performance",
    difficulty: "senior",
    title: "Optimize a Slow Computed Filter",
    prompt: "A computed product filter recalculates on unrelated UI changes. Refactor it to narrow dependencies and avoid mutating the source array.",
    starterCode: `const viewModel = reactive({ search: "", sort: "price", banner: "" });
const visibleProducts = computed(() => {
  return products.value
    .filter(product => product.name.includes(viewModel.search))
    .sort((a, b) => a.price - b.price);
});`,
    expectedSolution: `const search = ref("");
const sort = ref<"price" | "popularity">("price");

const normalizedSearch = computed(() => search.value.trim().toLowerCase());

const visibleProducts = computed(() => {
  const filtered = products.value.filter((product) =>
    product.name.toLowerCase().includes(normalizedSearch.value),
  );

  return [...filtered].sort((a, b) =>
    sort.value === "price" ? a.price - b.price : b.popularity - a.popularity,
  );
});`,
    hints: ["Do not close over a broad reactive object.", "Copy before sorting.", "Precompute normalized search."],
    evaluationCriteria: ["narrow reactive reads", "immutable sorting", "case-insensitive search", "clear sort union", "measurable invalidation reduction"],
    explanation: "The refactor limits invalidation to search, sort, and products. It also avoids mutating the original products array.",
    commonMistakes: ["sort directly on products.value", "reading unrelated viewModel fields", "memoizing without fixing dependency tracking"],
    interviewerFollowUps: ["When would virtualization be needed?", "How would you profile this?", "What if products come from Apollo cache?"],
  },
  {
    id: "code-memory-leak-12",
    topic: "browser-performance",
    difficulty: "mid",
    title: "Fix Event Listener Memory Leak",
    prompt: "Fix a composable that adds a resize listener whenever the filter drawer opens. The listener should not leak after unmount.",
    starterCode: `export function useGridDensity() {
  const columns = ref(3);
  window.addEventListener("resize", () => {
    columns.value = window.innerWidth > 900 ? 4 : 2;
  });
  return { columns };
}`,
    expectedSolution: `import { onMounted, onUnmounted, ref } from "vue";

export function useGridDensity() {
  const columns = ref(3);

  function updateColumns() {
    columns.value = window.innerWidth > 900 ? 4 : window.innerWidth > 640 ? 3 : 2;
  }

  onMounted(() => {
    updateColumns();
    window.addEventListener("resize", updateColumns, { passive: true });
  });

  onUnmounted(() => {
    window.removeEventListener("resize", updateColumns);
  });

  return { columns };
}`,
    hints: ["The function passed to removeEventListener must match.", "Register in component lifecycle.", "CSS grid may be a better final answer for pure layout."],
    evaluationCriteria: ["same handler reference", "cleanup on unmount", "initial calculation", "no module-scope listener", "recognizes CSS alternative"],
    explanation: "The leak happens because the original anonymous handler cannot be removed and runs even after the component is gone.",
    commonMistakes: ["Removing a different function", "Registering at import time", "Using JS where CSS would handle layout"],
    interviewerFollowUps: ["How would ResizeObserver cleanup differ?", "How would you test cleanup?", "When would you avoid JS entirely?"],
  },
  {
    id: "code-event-bus-13",
    topic: "vue-migration",
    difficulty: "senior",
    title: "Replace Event Bus With Pinia",
    prompt: "Replace a legacy event bus used for saved product state with an explicit Pinia store API.",
    starterCode: `eventBus.$emit("product:saved", product.id);
eventBus.$on("product:saved", id => {
  this.savedIds.push(id);
});`,
    expectedSolution: `export const useSavedProductsStore = defineStore("savedProducts", () => {
  const savedIds = ref<string[]>([]);

  function save(productId: string) {
    if (!savedIds.value.includes(productId)) savedIds.value = [...savedIds.value, productId];
  }

  function remove(productId: string) {
    savedIds.value = savedIds.value.filter((id) => id !== productId);
  }

  function toggle(productId: string) {
    savedIds.value.includes(productId) ? remove(productId) : save(productId);
  }

  return { savedIds, save, remove, toggle };
});

// component
const savedProducts = useSavedProductsStore();
function onSaveClick(productId: string) {
  savedProducts.toggle(productId);
}`,
    hints: ["Saved products are state, not a transient notification.", "Use named actions.", "Keep event names out of new code."],
    evaluationCriteria: ["no event bus dependency", "idempotent save", "centralized mutations", "easy component usage", "testable store"],
    explanation: "A store makes saved product state inspectable and testable. Components express intent through actions instead of broadcasting string events.",
    commonMistakes: ["Recreating a bus with mitt without changing architecture", "Duplicating savedIds in each component", "No idempotency"],
    interviewerFollowUps: ["When is an event emitter still acceptable?", "How do you migrate consumers incrementally?", "What should analytics listen to?"],
  },
  {
    id: "code-vite-env-14",
    topic: "vite-webpack",
    difficulty: "junior",
    title: "Convert Webpack Env Usage to Vite",
    prompt: "Convert Webpack process.env usage to Vite import.meta.env and keep secrets out of client code.",
    starterCode: `const apiUrl = process.env.API_URL;
const secret = process.env.API_SECRET;
export const config = { apiUrl, secret };`,
    expectedSolution: `const apiUrl = import.meta.env.VITE_API_URL;

if (!apiUrl) {
  throw new Error("Missing VITE_API_URL");
}

export const config = {
  apiUrl,
  mode: import.meta.env.MODE,
  isProduction: import.meta.env.PROD,
};

// API_SECRET must stay server-side and should not use the VITE_ prefix.`,
    hints: ["Only VITE_ variables are exposed to browser code by default.", "Validate required runtime assumptions.", "Do not migrate server secrets into client env."],
    evaluationCriteria: ["uses import.meta.env", "uses VITE_ prefix for public values", "does not expose secret", "validates required config", "knows mode flags"],
    explanation: "Vite intentionally gates client-exposed env variables. Migration is a chance to audit which values should reach the browser.",
    commonMistakes: ["Using process.env in Vite browser code", "Prefixing secrets with VITE_", "No missing-env behavior"],
    interviewerFollowUps: ["How would CI provide env values?", "How would different deploy environments work?", "What belongs in backend config instead?"],
  },
  {
    id: "code-brittle-test-15",
    topic: "testing",
    difficulty: "mid",
    title: "Fix a Brittle Vue Test Utils Test",
    prompt: "Refactor a brittle selector-based test for a product card save button into a behavior-oriented test.",
    starterCode: `const button = wrapper.find(".card > div:nth-child(4) button");
await button.trigger("click");
expect(wrapper.vm.saved).toBe(true);`,
    expectedSolution: `const button = wrapper.get("button[aria-label='Save Travel Hoodie']");
await button.trigger("click");

expect(wrapper.emitted("toggle-save")).toEqual([["p-1"]]);
expect(button.attributes("aria-pressed")).toBe("true");`,
    hints: ["Find controls by stable accessible names.", "Assert public behavior.", "Avoid wrapper.vm internals."],
    evaluationCriteria: ["stable selector", "asserts emitted event or rendered state", "checks accessibility state", "survives markup refactors", "does not inspect private fields"],
    explanation: "The improved test reflects what users and parent components rely on: a named button, a save event, and pressed state.",
    commonMistakes: ["nth-child selectors", "wrapper.vm assertions", "snapshot-only tests"],
    interviewerFollowUps: ["Would Testing Library change this?", "How would you test keyboard activation?", "What if the accessible name is translated?"],
  },
  {
    id: "code-split-component-16",
    topic: "frontend-architecture",
    difficulty: "senior",
    title: "Split a Large Product Component",
    prompt: "Given a component that owns query state, filters, product cards, and analytics, propose concrete extracted modules and one sample interface.",
    starterCode: `ProductDiscovery.vue
- 700 lines
- fetches products
- renders filters
- renders cards
- tracks analytics
- handles drawer animation`,
    expectedSolution: `// useProductDiscovery.ts
export function useProductDiscovery(initialFilters: ProductFilters) {
  const filters = ref(initialFilters);
  const query = useProductsQuery(filters);
  function updateFilters(next: Partial<ProductFilters>) {
    filters.value = { ...filters.value, ...next };
    trackFilterApplied(next);
  }
  return { filters, updateFilters, ...query };
}

// ProductDiscovery.vue composes:
// ProductFilterPanel: filter controls and emits typed changes
// ProductGrid: renders cards and empty/loading/error states
// ProductCard: accessible product summary and save action
// useProductDiscovery: query variables and orchestration`,
    hints: ["Split by responsibility and change reason.", "Keep analytics out of leaf card rendering.", "Define typed emits/props."],
    evaluationCriteria: ["clear module boundaries", "typed interfaces", "no store dumping", "testable units", "analytics side effects isolated"],
    explanation: "The split creates stable contracts around data orchestration, controls, and rendering without fragmenting every line into tiny pieces.",
    commonMistakes: ["Extracting arbitrary template chunks", "Putting all logic in Pinia", "Leaving analytics scattered in every child"],
    interviewerFollowUps: ["Which piece gets integration tested?", "How would you avoid prop drilling?", "What would you not extract yet?"],
  },
  {
    id: "code-accessible-card-17",
    topic: "ui-ux",
    difficulty: "mid",
    title: "Improve Product Card Accessibility",
    prompt: "Refactor a div-heavy product card into semantic HTML with an accessible save button and trustworthy price presentation.",
    starterCode: `<div class="card" @click="open(product)">
  <img :src="product.image" />
  <div>{{ product.name }}</div>
  <div>{{ product.price }}</div>
  <div @click.stop="save(product)">♡</div>
</div>`,
    expectedSolution: `<article class="card" :aria-labelledby="\`product-\${product.id}-name\`">
  <img :src="product.image" :alt="product.name" width="320" height="240" loading="lazy" />
  <h3 :id="\`product-\${product.id}-name\`">{{ product.name }}</h3>
  <p>
    <span class="price">{{ formatCurrency(product.price) }}</span>
    <span v-if="product.wasPrice" class="was-price">{{ formatCurrency(product.wasPrice) }}</span>
  </p>
  <RouterLink :to="\`/products/\${product.id}\`">View details</RouterLink>
  <button
    type="button"
    :aria-pressed="isSaved"
    :aria-label="isSaved ? \`Remove \${product.name} from saved products\` : \`Save \${product.name}\`"
    @click="emit('toggle-save', product.id)"
  >
    Save
  </button>
</article>`,
    hints: ["Do not make the whole card a click target if it contains another button.", "Name icon buttons.", "Give images dimensions to avoid layout shift."],
    evaluationCriteria: ["semantic article/heading", "named actionable controls", "no nested interactive conflict", "price clarity", "image alt and dimensions"],
    explanation: "The card supports keyboard users, assistive tech, and reliable tests while keeping shopping information clear.",
    commonMistakes: ["Clickable div card with nested click target", "Unlabeled heart icon", "Missing price context"],
    interviewerFollowUps: ["How would you handle decorative images?", "What if the whole card must be clickable?", "How would translations affect aria labels?"],
  },
  {
    id: "code-modal-keyboard-18",
    topic: "css-responsive",
    difficulty: "senior",
    title: "Add Keyboard Navigation to a Modal",
    prompt: "Add Escape close, initial focus, and focus return behavior for a product detail modal.",
    starterCode: `onMounted(() => {
  // modal opens
});`,
    expectedSolution: `const modalRef = ref<HTMLElement | null>(null);
const previousFocus = ref<HTMLElement | null>(null);

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") emit("close");
}

onMounted(async () => {
  previousFocus.value = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  document.addEventListener("keydown", onKeydown);
  await nextTick();
  modalRef.value?.focus();
});

onUnmounted(() => {
  document.removeEventListener("keydown", onKeydown);
  previousFocus.value?.focus();
});`,
    hints: ["Store the previously focused element.", "Remove document listeners.", "A full focus trap may be needed for production."],
    evaluationCriteria: ["Escape closes", "initial focus moves into modal", "focus returns", "listener cleanup", "recognizes focus trap need"],
    explanation: "Accessible modals must manage keyboard flow. Escape and focus return are the baseline before adding a complete focus trap.",
    commonMistakes: ["No focus movement", "Leaked keydown listener", "Closing on Escape while focus remains behind modal"],
    interviewerFollowUps: ["How would you implement focus trapping?", "How should background content be hidden?", "How would reduced motion affect modal animation?"],
  },
  {
    id: "code-layout-thrash-19",
    topic: "browser-performance",
    difficulty: "senior",
    title: "Prevent Layout Thrashing",
    prompt: "Refactor a resize handler that reads and writes layout in a loop for every product tile.",
    starterCode: `window.addEventListener("resize", () => {
  cards.forEach(card => {
    const width = card.offsetWidth;
    card.style.height = width * 1.2 + "px";
  });
});`,
    expectedSolution: `let frameId: number | null = null;

function updateCardHeights() {
  frameId = null;
  const measurements = cards.map((card) => card.offsetWidth);
  cards.forEach((card, index) => {
    card.style.height = measurements[index] * 1.2 + "px";
  });
}

window.addEventListener("resize", () => {
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = requestAnimationFrame(updateCardHeights);
});

// Prefer CSS when possible:
// .card-media { aspect-ratio: 5 / 6; }`,
    hints: ["Batch reads before writes.", "Throttle to animation frames.", "CSS aspect-ratio is often better."],
    evaluationCriteria: ["separates reads and writes", "uses requestAnimationFrame", "cancels stale frames", "mentions CSS alternative", "cleans up in component code"],
    explanation: "The refactor reduces forced synchronous layout. The best production answer may be to replace the JS entirely with aspect-ratio.",
    commonMistakes: ["Reading after every write", "Running on every resize event immediately", "Forgetting listener/frame cleanup"],
    interviewerFollowUps: ["How would you measure the improvement?", "What cleanup is needed?", "When is ResizeObserver appropriate?"],
  },
  {
    id: "code-risk-register-20",
    topic: "frontend-architecture",
    difficulty: "senior",
    title: "Write a Migration Risk Register",
    prompt: "Write a risk register for migrating a Twig/Vue 2 product page to Vue 3 and Vite.",
    starterCode: `Risk:
Impact:
Mitigation:`,
    expectedSolution: `const migrationRisks = [
  {
    risk: "Product price or sale badge renders differently after Vue 3 migration",
    impact: "High customer trust and conversion risk",
    likelihood: "Medium",
    detection: "Visual regression checks, unit tests for formatters, analytics on product-card clicks",
    mitigation: "Keep formatter adapter stable, migrate ProductCard behind a feature flag",
    rollback: "Disable migrated card flag and serve legacy Twig/Vue 2 widget",
    owner: "Frontend engineer with PM sign-off",
  },
  {
    risk: "Vite asset path changes break campaign images",
    impact: "Medium merchandising risk",
    likelihood: "Medium",
    detection: "Production build preview and image smoke test",
    mitigation: "Inventory require.context usage and replace with import.meta.glob",
    rollback: "Revert asset-loader PR independently from Vue component changes",
    owner: "Build migration owner",
  },
];`,
    hints: ["Include detection and rollback, not just fear.", "Prioritize customer-visible flows.", "Assign owners."],
    evaluationCriteria: ["clear risk fields", "customer impact", "migration-specific mitigations", "rollback path", "owner and detection signal"],
    explanation: "A useful risk register turns migration uncertainty into testable, owned work.",
    commonMistakes: ["No rollback path", "Risks too vague to act on", "Only technical concerns without user impact"],
    interviewerFollowUps: ["Which risk would you tackle first?", "How would you present this to a PM?", "What metrics would define success?"],
  },
  {
    id: "code-watch-effect-21",
    topic: "vue-composition-api",
    difficulty: "mid",
    title: "Replace Accidental watchEffect Dependencies",
    prompt: "Refactor a watchEffect that refetches products when unrelated UI state changes.",
    starterCode: `watchEffect(() => {
  if (drawerOpen.value) console.debug("drawer open");
  loadProducts(search.value, category.value);
});`,
    expectedSolution: `watch([search, category], ([nextSearch, nextCategory]) => {
  loadProducts(nextSearch, nextCategory);
}, { immediate: true });

watch(drawerOpen, (isOpen) => {
  if (isOpen) console.debug("drawer open");
});`,
    hints: ["Use watchEffect for broad reactive effects only when broad tracking is intended.", "Separate analytics/debug from data fetching.", "Use explicit sources for network work."],
    evaluationCriteria: ["network watch has explicit dependencies", "unrelated drawer state separated", "immediate initial load", "readable intent", "less accidental refetching"],
    explanation: "The original effect tracked drawerOpen and query inputs together. Explicit watches make the trigger contract visible.",
    commonMistakes: ["Leaving debug reads inside network effect", "Using onMounted only", "Adding boolean guards without changing dependencies"],
    interviewerFollowUps: ["When is watchEffect appropriate?", "How would you debounce search?", "How would you cancel old requests?"],
  },
  {
    id: "code-shallow-ref-22",
    topic: "vue-composition-api",
    difficulty: "mid",
    title: "Store an External Instance Safely",
    prompt: "A component integrates a third-party product image carousel. Store the instance without deep proxying it and dispose it on unmount.",
    starterCode: `const carousel = reactive({});
onMounted(() => {
  carousel.instance = new VendorCarousel(el.value);
});`,
    expectedSolution: `const carousel = shallowRef<VendorCarousel | null>(null);
const el = ref<HTMLElement | null>(null);

onMounted(() => {
  if (el.value) carousel.value = new VendorCarousel(el.value);
});

onUnmounted(() => {
  carousel.value?.destroy();
  carousel.value = null;
});`,
    hints: ["External class instances usually do not need deep proxying.", "Own disposal near creation.", "Keep DOM refs local."],
    evaluationCriteria: ["uses shallowRef", "guards element existence", "destroys instance", "does not put instance in Pinia", "keeps imperative API contained"],
    explanation: "shallowRef tracks the instance reference without proxying vendor internals. Cleanup prevents retained DOM and listeners.",
    commonMistakes: ["reactive vendor instance", "no destroy call", "global store for DOM-bound object"],
    interviewerFollowUps: ["When would markRaw be appropriate?", "How would tests mock VendorCarousel?", "What happens on route change?"],
  },
  {
    id: "code-vmodel-23",
    topic: "vue-migration",
    difficulty: "mid",
    title: "Migrate Custom v-model",
    prompt: "Convert a Vue 2 custom search input using value/input to the Vue 3 modelValue/update:modelValue contract.",
    starterCode: `<input :value="value" @input="$emit('input', $event.target.value)" />`,
    expectedSolution: `<script setup lang="ts">
defineProps<{ modelValue: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
</script>

<template>
  <input
    type="search"
    :value="modelValue"
    @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>`,
    hints: ["Vue 3 default v-model prop is modelValue.", "The emitted event is update:modelValue.", "Type the event payload."],
    evaluationCriteria: ["correct prop/event names", "typed emit", "no this usage", "search input semantics", "parent can use v-model"],
    explanation: "Custom v-model migration is common in Vue 2 to Vue 3 work, especially for form-heavy filter interfaces.",
    commonMistakes: ["Keeping input event with v-model", "Using value plus update:value accidentally", "Untyped event target access"],
    interviewerFollowUps: ["How do named v-models work?", "How would modifiers be handled?", "How would you preserve backward compatibility temporarily?"],
  },
  {
    id: "code-import-meta-glob-24",
    topic: "vite-webpack",
    difficulty: "senior",
    title: "Replace require.context Assets",
    prompt: "Migrate Webpack require.context badge assets to Vite import.meta.glob with a typed lookup.",
    starterCode: `const badges = require.context("../assets/badges", false, /\.svg$/);
export function getBadge(name) {
  return badges("./" + name + ".svg");
}`,
    expectedSolution: `const badgeModules = import.meta.glob("../assets/badges/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

export function getBadgeUrl(name: string): string | undefined {
  const entry = Object.entries(badgeModules).find(([path]) => path.endsWith(\`/\${name}.svg\`));
  return entry?.[1];
}`,
    hints: ["Choose eager or lazy deliberately.", "Use ?url when you need the resolved asset URL.", "Return undefined for missing badges rather than throwing in render."],
    evaluationCriteria: ["uses import.meta.glob", "typed lookup", "asset URL handling", "missing asset behavior", "no require.context"],
    explanation: "Vite glob imports make file maps explicit and compatible with ESM while preserving asset hashing.",
    commonMistakes: ["Trying to polyfill require.context", "Returning modules instead of URLs", "No behavior for missing campaign badges"],
    interviewerFollowUps: ["When would lazy badge imports be useful?", "How would this affect build chunks?", "How would tests cover missing assets?"],
  },
  {
    id: "code-graphql-fragment-25",
    topic: "graphql-apollo",
    difficulty: "mid",
    title: "Create a Product Card Fragment",
    prompt: "Write a GraphQL fragment for product card data and show how a list query would use it without over-fetching detail fields.",
    starterCode: `query Products {
  products {
    id
    name
    price
    description
    reviews { body author rating }
    seller { address phone }
  }
}`,
    expectedSolution: `fragment ProductCardFields on Product {
  id
  name
  imageUrl
  price {
    current
    previous
    currency
  }
  rating
  reviewCount
  isSaved
}

query ProductList($search: String, $category: String, $first: Int!, $after: String) {
  products(search: $search, category: $category, first: $first, after: $after) {
    edges {
      cursor
      node {
        ...ProductCardFields
      }
    }
    pageInfo {
      endCursor
      hasNextPage
    }
  }
}`,
    hints: ["Only include fields visible on the card.", "Keep detail drawer fields out of the grid query.", "Use variables for filters and pagination."],
    evaluationCriteria: ["fragment on Product", "narrow fields", "uses variables", "includes pageInfo", "does not fetch review bodies or seller internals"],
    explanation: "The fragment aligns the query with the product-card contract and keeps expensive detail data behind a later interaction.",
    commonMistakes: ["Mega-fragment used everywhere", "Copy-pasted card fields", "Fetching nested detail data for every grid card"],
    interviewerFollowUps: ["How would codegen type this?", "How does normalized cache use ids?", "When would a fragment become too broad?"],
  },
  {
    id: "code-apollo-optimistic-26",
    topic: "graphql-apollo",
    difficulty: "senior",
    title: "Add Optimistic Save Mutation",
    prompt: "Write an Apollo-style optimistic save mutation shape for a product card.",
    starterCode: `saveProduct({ variables: { id: product.id } });`,
    expectedSolution: `saveProduct({
  variables: { id: product.id },
  optimisticResponse: {
    __typename: "Mutation",
    saveProduct: {
      __typename: "Product",
      id: product.id,
      isSaved: true,
    },
  },
  update(cache, { data }) {
    const saved = data?.saveProduct;
    if (!saved) return;
    cache.modify({
      id: cache.identify({ __typename: "Product", id: saved.id }),
      fields: {
        isSaved: () => saved.isSaved,
      },
    });
  },
});`,
    hints: ["Optimistic response should match the real mutation payload shape.", "Include __typename and id.", "Plan failure reconciliation."],
    evaluationCriteria: ["stable identity", "matching payload shape", "cache update", "clear failure path in real UI", "does not randomize IDs"],
    explanation: "Optimistic UI works when Apollo can identify and update the same normalized entity the product card reads.",
    commonMistakes: ["Missing __typename", "Returning only success true", "No rollback or error messaging"],
    interviewerFollowUps: ["How does errorPolicy affect this?", "When would you refetch instead?", "What if save is auth-gated?"],
  },
  {
    id: "code-store-composition-27",
    topic: "pinia-state",
    difficulty: "senior",
    title: "Split a Dumping-Ground Store",
    prompt: "Refactor a store that contains saved products, filter drawer UI, quiz progress, and auth currency into better boundaries.",
    starterCode: `export const useAppStore = defineStore("app", {
  state: () => ({ savedIds: [], drawerOpen: false, completedQuestions: [], currency: "CAD" })
});`,
    expectedSolution: `export const useSavedProductsStore = defineStore("savedProducts", () => {
  const savedIds = ref<string[]>([]);
  const savedCount = computed(() => savedIds.value.length);
  return { savedIds, savedCount, toggleSaved };
});

export const useProgressStore = defineStore("progress", () => {
  const completedQuestionIds = ref<string[]>([]);
  return { completedQuestionIds, markComplete };
});

// drawerOpen stays local to ProductDiscovery or FilterDrawer.
// currency comes from an auth/profile or formatting service adapter, not the saved-products store.`,
    hints: ["Classify durable shared state versus local UI state.", "Group by domain, not convenience.", "Do not make one migration superstore."],
    evaluationCriteria: ["domain stores", "local drawer state", "no unrelated auth data", "named actions", "migration path from old store"],
    explanation: "The refactor reduces coupling and makes it clear which features own which state.",
    commonMistakes: ["One useAppStore forever", "Moving drawer state to another global store", "Mixing user profile and product saves"],
    interviewerFollowUps: ["How would you migrate consumers gradually?", "What belongs in route query instead?", "How would persistence differ per store?"],
  },
  {
    id: "code-composable-test-28",
    topic: "testing",
    difficulty: "senior",
    title: "Test a Lifecycle Composable",
    prompt: "Show how to test a useWindowWidth composable that registers and removes a resize listener.",
    starterCode: `it("updates width", () => {
  const { width } = useWindowWidth();
});`,
    expectedSolution: `const Harness = defineComponent({
  setup() {
    return useWindowWidth();
  },
  template: "<span>{{ width }}</span>",
});

it("updates width and cleans up", async () => {
  const add = vi.spyOn(window, "addEventListener");
  const remove = vi.spyOn(window, "removeEventListener");
  const wrapper = mount(Harness);

  Object.defineProperty(window, "innerWidth", { value: 720, configurable: true });
  window.dispatchEvent(new Event("resize"));
  await nextTick();

  expect(wrapper.text()).toBe("720");
  wrapper.unmount();
  expect(add).toHaveBeenCalledWith("resize", expect.any(Function));
  expect(remove).toHaveBeenCalledWith("resize", expect.any(Function));
});`,
    hints: ["Lifecycle hooks need a component scope.", "Dispatch a real resize event.", "Unmount to assert cleanup."],
    evaluationCriteria: ["harness component", "listener registration", "state update", "unmount cleanup", "no private hook calls"],
    explanation: "A harness lets Vue run lifecycle hooks normally while keeping the test focused on composable behavior.",
    commonMistakes: ["Calling the composable outside setup", "No unmount assertion", "Using arbitrary timeouts"],
    interviewerFollowUps: ["How would ResizeObserver be mocked?", "What if the listener is passive?", "How would SSR guards be tested?"],
  },
  {
    id: "code-async-flush-29",
    topic: "testing",
    difficulty: "mid",
    title: "Fix Async Test Timing",
    prompt: "A component loads products on mount. Refactor the test so assertions wait for promises and Vue updates.",
    starterCode: `mount(ProductList);
expect(wrapper.text()).toContain("Travel Hoodie");`,
    expectedSolution: `import flushPromises from "flush-promises";

const wrapper = mount(ProductList, {
  global: {
    plugins: [createTestingPinia()],
  },
});

await flushPromises();
await nextTick();

expect(wrapper.text()).toContain("Travel Hoodie");
expect(wrapper.find("[role='alert']").exists()).toBe(false);`,
    hints: ["Promise resolution and DOM updates are separate steps.", "Avoid sleeps.", "Assert that the wrong state is gone too."],
    evaluationCriteria: ["awaits promises", "awaits DOM update", "no arbitrary timeout", "asserts meaningful UI", "test setup includes needed plugins"],
    explanation: "Async Vue tests fail when they assert before both data promises and Vue rendering have settled.",
    commonMistakes: ["setTimeout sleeps", "No plugin setup", "Assuming mount waits for async side effects"],
    interviewerFollowUps: ["How would fake timers interact?", "How would you test loading first?", "What if the composable uses Suspense?"],
  },
  {
    id: "code-core-vitals-30",
    topic: "browser-performance",
    difficulty: "mid",
    title: "Improve Product Image Loading",
    prompt: "Adjust product image markup to reduce CLS and improve loading behavior for a responsive product grid.",
    starterCode: `<img :src="product.imageUrl" :alt="product.name" />`,
    expectedSolution: `<img
  :src="product.imageUrl"
  :srcset="product.srcset"
  sizes="(min-width: 960px) 25vw, (min-width: 640px) 33vw, 100vw"
  :alt="product.name"
  width="320"
  height="240"
  loading="lazy"
  decoding="async"
/>`,
    hints: ["Width and height reserve aspect ratio.", "sizes helps the browser pick the right source.", "Do not lazy-load the LCP image if it is above the fold."],
    evaluationCriteria: ["intrinsic dimensions", "responsive source selection", "lazy loading applied thoughtfully", "alt text", "knows LCP exception"],
    explanation: "Product images affect both trust and Core Web Vitals. The markup gives the browser enough information to avoid waste and layout shifts.",
    commonMistakes: ["No dimensions", "Oversized images", "Lazy loading the first visible hero image"],
    interviewerFollowUps: ["How would you identify the LCP image?", "What CDN transforms would help?", "How would skeletons interact with CLS?"],
  },
  {
    id: "code-css-container-31",
    topic: "css-responsive",
    difficulty: "mid",
    title: "Use Container Queries for Product Cards",
    prompt: "Write CSS that lets a product card change layout based on its container width rather than viewport width.",
    starterCode: `.product-card {
  display: grid;
}`,
    expectedSolution: `.product-card-shell {
  container-type: inline-size;
}

.product-card {
  display: grid;
  gap: 0.75rem;
}

@container (min-width: 28rem) {
  .product-card {
    grid-template-columns: 9rem 1fr;
    align-items: start;
  }
}`,
    hints: ["Container queries need a query container.", "Use them when cards appear in different layout contexts.", "Keep viewport media queries for page-level layout."],
    evaluationCriteria: ["sets container-type", "uses @container", "component adapts locally", "does not require JS resize", "works with reusable card contexts"],
    explanation: "Container queries make ProductCard reusable in sidebars, grids, and recommendations without viewport-specific assumptions.",
    commonMistakes: ["Forgetting container-type", "Using JS to toggle layout classes", "Replacing every media query unnecessarily"],
    interviewerFollowUps: ["How would browser support be handled?", "What should the fallback be?", "How do scoped styles affect this?"],
  },
  {
    id: "code-url-filters-32",
    topic: "typescript-javascript",
    difficulty: "senior",
    title: "Parse Typed URL Filters",
    prompt: "Implement a typed parser for product discovery URL query filters with safe defaults.",
    starterCode: `const sort = route.query.sort as string;
const page = Number(route.query.page);`,
    expectedSolution: `type SortKey = "price" | "popularity";
type ProductFilters = { search: string; category: string; sort: SortKey; page: number };

function parseSort(value: unknown): SortKey {
  return value === "price" || value === "popularity" ? value : "popularity";
}

export function parseProductFilters(query: LocationQuery): ProductFilters {
  const first = (value: unknown) => Array.isArray(value) ? value[0] : value;
  const pageNumber = Number(first(query.page));

  return {
    search: String(first(query.search) ?? "").trim(),
    category: String(first(query.category) ?? "all"),
    sort: parseSort(first(query.sort)),
    page: Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber : 1,
  };
}`,
    hints: ["Route query values are user-controlled and can be arrays.", "Use runtime checks; TypeScript casts do not validate.", "Choose documented defaults."],
    evaluationCriteria: ["handles arrays", "validates sort", "clamps page", "trims search", "no unsafe casts as validation"],
    explanation: "URL state is an external input. Typed parsing prevents invalid links from creating impossible UI state.",
    commonMistakes: ["Casting route.query directly", "No page validation", "Breaking on repeated query params"],
    interviewerFollowUps: ["How would you sync changes back to the URL?", "How would tests cover malformed input?", "Where should parser live?"],
  },
  {
    id: "code-error-captured-33",
    topic: "frontend-architecture",
    difficulty: "senior",
    title: "Add a Vue Feature Error Boundary",
    prompt: "Use Vue patterns to catch descendant errors in a live-case feature area and render a fallback.",
    starterCode: `<template>
  <ProductDiscovery />
</template>`,
    expectedSolution: `<script setup lang="ts">
import { onErrorCaptured, ref } from "vue";

const featureError = ref<Error | null>(null);

onErrorCaptured((error) => {
  featureError.value = error instanceof Error ? error : new Error("Unknown product discovery error");
  reportFrontendError(featureError.value, { feature: "product-discovery" });
  return false;
});
</script>

<template>
  <div v-if="featureError" role="alert">
    <p>Product discovery is temporarily unavailable.</p>
    <button type="button" @click="featureError = null">Try again</button>
  </div>
  <ProductDiscovery v-else />
</template>`,
    hints: ["Vue uses onErrorCaptured rather than React error boundaries.", "Report the error.", "Render a user-facing fallback."],
    evaluationCriteria: ["uses onErrorCaptured", "sets fallback state", "reports error", "allows recovery", "does not swallow all context silently"],
    explanation: "Feature-level error handling can prevent a broken widget from blanking an entire shopping route.",
    commonMistakes: ["No fallback UI", "Catching and hiding without reporting", "Trying to wrap templates in try/catch"],
    interviewerFollowUps: ["What errors does this not catch?", "How would router-level handling work?", "How would monitoring group errors?"],
  },
  {
    id: "code-reduced-motion-34",
    topic: "ui-ux",
    difficulty: "mid",
    title: "Respect Reduced Motion in Drawer Animation",
    prompt: "Add CSS for a filter drawer animation that respects users who prefer reduced motion.",
    starterCode: `.drawer {
  transition: transform 300ms;
}`,
    expectedSolution: `.drawer {
  transform: translateX(100%);
  transition: transform 180ms ease;
}

.drawer[data-open="true"] {
  transform: translateX(0);
}

@media (prefers-reduced-motion: reduce) {
  .drawer {
    transition: none;
  }
}`,
    hints: ["Animate transform instead of layout properties.", "Short motion is often enough.", "Support prefers-reduced-motion."],
    evaluationCriteria: ["transform-based", "open state", "reduced-motion support", "no width/left animation", "usable on mobile"],
    explanation: "The animation preserves the design intent while reducing jank and respecting accessibility preferences.",
    commonMistakes: ["Animating left or width", "No reduced-motion path", "Long animation that delays interaction"],
    interviewerFollowUps: ["How would you measure mobile jank?", "What about focus management?", "How should the backdrop animate?"],
  },
  {
    id: "code-ci-config-35",
    topic: "git-cicd",
    difficulty: "mid",
    title: "Sketch a Frontend CI Gate",
    prompt: "Write a GitHub Actions job for a Vue/Vite app that installs dependencies, typechecks, tests, and builds.",
    starterCode: `name: CI
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps: []`,
    expectedSolution: `name: CI
on:
  pull_request:
  push:
    branches: [main]

jobs:
  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - run: npm test`,
    hints: ["Use npm ci for lockfile installs.", "Build should include typecheck in this project.", "Cache dependencies through setup-node."],
    evaluationCriteria: ["runs on PR", "uses lockfile install", "sets node version", "builds production app", "runs tests"],
    explanation: "A useful CI gate proves install, type safety, production bundling, and unit behavior before merge.",
    commonMistakes: ["Only running dev server", "Skipping build", "Using npm install in CI without reason"],
    interviewerFollowUps: ["Where would lint fit?", "How would flaky tests be handled?", "What should block deployment?"],
  },
  {
    id: "code-mock-interview-score-36",
    topic: "typescript-javascript",
    difficulty: "mid",
    title: "Compute Weak Topic Summary",
    prompt: "Given answered MCQs, compute weak topics by incorrect answer count with stable sorting.",
    starterCode: `function weakTopics(answers) {
  return [];
}`,
    expectedSolution: `type Answer = { topic: Topic; correct: boolean };

export function weakTopics(answers: Answer[]) {
  const counts = new Map<Topic, number>();

  for (const answer of answers) {
    if (!answer.correct) counts.set(answer.topic, (counts.get(answer.topic) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([topic, misses]) => ({ topic, misses }))
    .sort((a, b) => b.misses - a.misses || a.topic.localeCompare(b.topic));
}`,
    hints: ["Only incorrect answers contribute.", "Return structured data, not display text.", "Use a deterministic tie-breaker."],
    evaluationCriteria: ["typed inputs", "counts misses", "stable tie-break", "display independent", "handles empty answers"],
    explanation: "Scoring helpers should be pure and deterministic so the mock-interview page and tests can share them.",
    commonMistakes: ["Counting all attempts as weakness", "Returning localized labels from core logic", "Unstable tie ordering"],
    interviewerFollowUps: ["How would difficulty weighting work?", "What belongs in Pinia?", "How would you persist attempts?"],
  },
  {
    id: "code-route-splitting-37",
    topic: "vite-webpack",
    difficulty: "mid",
    title: "Lazy Load Interview Routes",
    prompt: "Refactor Vue Router route definitions so heavy study and live-case pages are lazy loaded.",
    starterCode: `import LiveCaseView from "@/views/LiveCaseView.vue";
const routes = [{ path: "/live-case", component: LiveCaseView }];`,
    expectedSolution: `const routes = [
  {
    path: "/live-case",
    name: "live-case",
    component: () => import("@/views/LiveCaseView.vue"),
  },
  {
    path: "/study-guide",
    name: "study-guide",
    component: () => import("@/views/StudyGuideView.vue"),
  },
];`,
    hints: ["Dynamic import creates a split point.", "Name routes for maintainability.", "Keep the dashboard eager if it is the first screen."],
    evaluationCriteria: ["uses dynamic import", "route names", "heavy routes deferred", "no broken aliases", "understands chunk tradeoffs"],
    explanation: "Route-level splitting defers code for non-initial study surfaces, reducing initial load for the dashboard.",
    commonMistakes: ["Lazy loading every tiny component", "Forgetting alias config", "Assuming total bytes disappear"],
    interviewerFollowUps: ["How would you inspect chunk output?", "When would prefetching help?", "How does this differ in dev?"],
  },
  {
    id: "code-apollo-error-policy-38",
    topic: "graphql-apollo",
    difficulty: "senior",
    title: "Render Partial GraphQL Data",
    prompt: "Handle an Apollo result where products render but a recommendation field returns GraphQL errors.",
    starterCode: `if (error.value) return "Error";
return data.value.products;`,
    expectedSolution: `const hasProducts = computed(() => (data.value?.products?.items.length ?? 0) > 0);
const recommendationError = computed(() =>
  graphQLErrors.value.some((error) => error.path?.includes("recommendations")),
);

// query uses errorPolicy: "all"
// UI renders products when hasProducts is true and shows an inline recommendation warning instead of blanking the grid.`,
    hints: ["Partial data can be useful.", "Do not collapse every GraphQL error into full-page failure.", "Still surface the degraded part."],
    evaluationCriteria: ["distinguishes partial from fatal", "keeps product grid usable", "surfaces degraded field", "knows errorPolicy all", "does not hide errors"],
    explanation: "GraphQL can return data and errors together. Product browsing can continue while a secondary section reports degraded recommendations.",
    commonMistakes: ["Blanking the whole page", "Ignoring errors because data exists", "No path-aware handling"],
    interviewerFollowUps: ["What errors should be full-page?", "How would monitoring capture partial failures?", "How would tests mock this?"],
  },
  {
    id: "code-product-card-props-39",
    topic: "typescript-javascript",
    difficulty: "junior",
    title: "Narrow Product Card Props",
    prompt: "Create a narrow ProductCard prop type from a larger GraphQL product model.",
    starterCode: `defineProps<{ product: any }>();`,
    expectedSolution: `type ProductCardProduct = {
  id: string;
  name: string;
  imageUrl: string;
  price: {
    current: number;
    previous?: number | null;
    currency: "CAD" | "USD";
  };
  rating?: number | null;
  reviewCount: number;
};

defineProps<{ product: ProductCardProduct; isSaved: boolean }>();`,
    hints: ["Type what the card renders.", "Model nullable sale/rating fields.", "Keep save state separate if it comes from UI state."],
    evaluationCriteria: ["no any", "narrow fields", "nullable data modeled", "currency constrained", "component contract readable"],
    explanation: "Narrow prop types make reusable components less coupled to changing query shapes.",
    commonMistakes: ["Passing entire query results", "Using optional fields for required display data", "Conflating product data and saved UI state"],
    interviewerFollowUps: ["How would GraphQL codegen types map here?", "Would you use Pick?", "Where should formatCurrency live?"],
  },
  {
    id: "code-live-tests-40",
    topic: "testing",
    difficulty: "senior",
    title: "Write Live-Case Test Targets",
    prompt: "List and sketch four tests for the product discovery live-case route.",
    starterCode: `describe("ProductDiscovery", () => {
  it("...", () => {});
});`,
    expectedSolution: `describe("ProductDiscovery", () => {
  it("renders loading, empty, error, and success states from mocked GraphQL", async () => {});
  it("filters by search and category without sending stale query variables", async () => {});
  it("sorts products by price and popularity while preserving source data", () => {});
  it("toggles saved products with an accessible pressed state", async () => {});
});`,
    hints: ["Cover states, interactions, and data logic.", "Use mocked GraphQL rather than a backend.", "Assert accessible button state for saves."],
    evaluationCriteria: ["at least four meaningful tests", "covers data states", "covers filters/sort", "covers saved behavior", "mentions accessibility"],
    explanation: "The live case is judged on more than feature completion. Tests should prove the product path handles common failures and interactions.",
    commonMistakes: ["Only snapshotting the page", "No error/empty coverage", "Testing implementation internals"],
    interviewerFollowUps: ["Which test would you write first in 15 minutes?", "What would be an integration test?", "How would you avoid test flakes?"],
  },
];
