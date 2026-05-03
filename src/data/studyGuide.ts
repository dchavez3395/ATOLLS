import type { StudyGuideSection } from "./types";

export const studyGuideSections: StudyGuideSection[] = [
  {
    topic: "vue-composition-api",
    title: "Vue 3 / Composition API",
    conciseExplanation: "Composition API is strongest when logic is organized around reusable behavior rather than component option buckets. Use refs for destructurable primitives, reactive for cohesive objects, computed for derived render state, and watch for explicit side effects such as fetching or analytics.",
    interviewPhrasing: "I choose computed for state the template derives and watch for effects that cross the component boundary. In composables, I prefer returning refs or readonly state plus named actions so consumers do not accidentally lose reactivity or mutate internals.",
    codeExample: `const search = ref("");
const normalizedSearch = computed(() => search.value.trim().toLowerCase());

watch(normalizedSearch, (value) => {
  trackSearchChanged(value);
});`,
    commonMistakes: ["Destructuring reactive objects without toRefs", "Using watchEffect for effects with accidental dependencies", "Putting third-party instances in deep reactive state"],
    interviewerLooksFor: ["reactivity mechanics", "side-effect boundaries", "composable API judgment", "lifecycle cleanup"],
  },
  {
    topic: "vue-migration",
    title: "Vue 2 to Vue 3 Migration",
    conciseExplanation: "Migration is not only syntax. Vue 3 changes this-context usage, filters, v-model contracts, plugin registration, fragments, and global APIs. The safest migration is incremental, covered by tests around customer-visible flows, and supported by rollback options.",
    interviewPhrasing: "I would inventory legacy patterns first, migrate isolated slices behind stable adapters, add tests around price/filter/save behavior, and avoid changing architecture and UX in the same risky release unless flags protect it.",
    codeExample: `// Vue 2: value + input
// Vue 3:
defineProps<{ modelValue: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();`,
    commonMistakes: ["Leaving this references in setup", "Recreating event buses instead of modeling state", "Big-bang rewrites without metrics"],
    interviewerLooksFor: ["incremental planning", "compatibility knowledge", "risk management", "rollback thinking"],
  },
  {
    topic: "vite-webpack",
    title: "Webpack to Vite",
    conciseExplanation: "Vite serves native ESM during development and bundles production with Rollup. Migration work often touches env variables, asset loading, aliases, CommonJS interop, dynamic imports, and production chunking.",
    interviewPhrasing: "I would map each Webpack loader or plugin responsibility to a Vite equivalent rather than copying config. I would verify both dev and production build because Vite's dev server and Rollup output have different failure modes.",
    codeExample: `const modules = import.meta.glob("../assets/badges/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});`,
    commonMistakes: ["Using process.env in client code", "Forgetting VITE_ prefix", "Testing only vite dev and not production build"],
    interviewerLooksFor: ["ESM understanding", "asset strategy", "dependency debugging", "build verification"],
  },
  {
    topic: "typescript-javascript",
    title: "TypeScript / Modern JavaScript",
    conciseExplanation: "TypeScript is most useful when it models UI contracts and impossible states. Narrow component props, discriminated unions, literal unions, runtime parsing for external input, and strict nullable handling all reduce shopping UI bugs.",
    interviewPhrasing: "I do not treat GraphQL or route input as automatically safe. I narrow API types at component boundaries and validate user-controlled state such as URL query filters before rendering.",
    codeExample: `type SortKey = "price" | "popularity";

function parseSort(value: unknown): SortKey {
  return value === "price" || value === "popularity" ? value : "popularity";
}`,
    commonMistakes: ["Casting route.query directly", "Using any for GraphQL data", "Non-null assertions in templates for nullable fields"],
    interviewerLooksFor: ["runtime validation awareness", "clear component contracts", "strict null handling", "async timing knowledge"],
  },
  {
    topic: "graphql-apollo",
    title: "GraphQL / Apollo Client",
    conciseExplanation: "Frontend GraphQL work includes query shape, variables, fragments, normalized cache identity, optimistic updates, pagination policies, partial data, and collaboration with backend on resolver cost.",
    interviewPhrasing: "I keep grid queries narrow, use fragments for component contracts, and inspect Apollo cache identity before reaching for broad refetches. I also consider over-fetching because frontend field choices can trigger backend cost.",
    codeExample: `fragment ProductCardFields on Product {
  id
  name
  imageUrl
  price { current currency }
  isSaved
}`,
    commonMistakes: ["Mega queries for every card", "Missing __typename/id in optimistic responses", "Mixing cursor pages across filter variables"],
    interviewerLooksFor: ["cache reasoning", "pagination contracts", "query cost awareness", "resilient loading/error states"],
  },
  {
    topic: "pinia-state",
    title: "Pinia / State Management",
    conciseExplanation: "Pinia should hold shared durable domain state, not every local UI detail. Good stores expose named actions, pure getters, guarded persistence, and stable APIs that components can use without knowing storage details.",
    interviewPhrasing: "I decide whether state is local, route state, server cache, or global app state before adding it to Pinia. Saved products and progress fit stores; hover state and a temporary drawer often stay local.",
    codeExample: `function toggleSaved(productId: string) {
  savedIds.value = savedIds.value.includes(productId)
    ? savedIds.value.filter((id) => id !== productId)
    : [...savedIds.value, productId];
}`,
    commonMistakes: ["One app-wide dumping-ground store", "Side effects in getters", "Assuming localStorage always works"],
    interviewerLooksFor: ["state ownership", "store API design", "persistence safety", "test isolation"],
  },
  {
    topic: "testing",
    title: "Vitest / Vue Test Utils",
    conciseExplanation: "Strong frontend tests assert user-visible behavior and public contracts. Unit test pure scoring/filtering helpers, component-test UI interactions and states, and mock GraphQL at a realistic composable boundary.",
    interviewPhrasing: "I avoid testing wrapper.vm internals when a role, label, emitted event, or store outcome represents the behavior. For async Vue tests, I control timers and await promises plus DOM updates deliberately.",
    codeExample: `await wrapper.get("button[aria-label='Save Travel Hoodie']").trigger("click");
expect(wrapper.emitted("toggle-save")).toEqual([["p-1"]]);`,
    commonMistakes: ["Broad snapshots", "arbitrary sleeps", "selector chains tied to CSS", "shared Pinia state between tests"],
    interviewerLooksFor: ["behavior-first assertions", "async reliability", "mocking strategy", "accessibility-oriented tests"],
  },
  {
    topic: "browser-performance",
    title: "Browser Rendering / Performance",
    conciseExplanation: "Performance issues often come from main-thread work, layout thrashing, too many DOM nodes, oversized images, broad reactive invalidations, and unnecessary initial JavaScript. Measure before optimizing.",
    interviewPhrasing: "I would identify whether the bottleneck is network, JavaScript, layout, paint, or image loading. Then I would apply the narrowest fix, such as route splitting, CSS layout, virtualization, or image sizing.",
    codeExample: `requestAnimationFrame(() => {
  const widths = cards.map((card) => card.offsetWidth);
  cards.forEach((card, index) => {
    card.style.height = widths[index] * 1.2 + "px";
  });
});`,
    commonMistakes: ["Interleaving DOM reads and writes", "Lazy-loading the LCP image", "Rendering hundreds of invisible cards"],
    interviewerLooksFor: ["rendering pipeline knowledge", "Core Web Vitals awareness", "measurement discipline", "cleanup of listeners/timers"],
  },
  {
    topic: "css-responsive",
    title: "CSS Architecture / Responsive UI",
    conciseExplanation: "Responsive shopping UI needs stable layout, readable product information, accessible controls, focus states, and CSS that scales across features. Scoped component styles pair well with shared design tokens.",
    interviewPhrasing: "I prefer native layout tools such as grid, flex, aspect-ratio, and container queries before JavaScript layout. I test long product names, touch targets, focus states, and mobile widths.",
    codeExample: `.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}`,
    commonMistakes: ["Clickable div controls", "hidden focus outlines", "text overlap on localization", "global CSS sprawl"],
    interviewerLooksFor: ["semantic HTML", "responsive judgment", "accessibility", "maintainable CSS boundaries"],
  },
  {
    topic: "frontend-architecture",
    title: "Frontend Architecture",
    conciseExplanation: "Good architecture reduces change coupling. Route components orchestrate, composables own reusable behavior, feature components render focused UI, API layers isolate transport, and tests protect the contracts.",
    interviewPhrasing: "I split by responsibility and reason to change, not just file length. For a product discovery page, I would separate query state, filters, grid/card rendering, and analytics side effects.",
    codeExample: `const { filters, updateFilters, products, loading, error } = useProductDiscovery();
// Route composes ProductFilterPanel and ProductGrid.`,
    commonMistakes: ["God route components", "stores as dumping grounds", "route-aware reusable components", "hidden global dependencies"],
    interviewerLooksFor: ["component boundaries", "dependency isolation", "migration risk management", "technical debt tradeoffs"],
  },
  {
    topic: "ui-ux",
    title: "Shopping UI / UX Judgment",
    conciseExplanation: "Shopping UX depends on trust, recovery, scannability, and responsiveness. Loading, empty, error, partial, and optimistic states should each communicate a different truth to the user.",
    interviewPhrasing: "I treat UI states as part of correctness. A blank grid, network failure, no matches, and background refetch should not all look the same, especially when users are comparing products.",
    codeExample: `<div v-if="error" role="alert">
  <p>Products could not be loaded.</p>
  <button type="button" @click="refetch">Try again</button>
</div>`,
    commonMistakes: ["Confusing empty with error", "hover-only critical actions", "optimistic UI with no rollback", "filter state hidden from users"],
    interviewerLooksFor: ["state design", "mobile-first thinking", "trust cues", "PM/design collaboration"],
  },
  {
    topic: "git-cicd",
    title: "Git Workflows / CI/CD",
    conciseExplanation: "Healthy frontend delivery uses focused PRs, clear review notes, typecheck/test/build gates, migration branch hygiene, and rollback plans for risky customer-facing changes.",
    interviewPhrasing: "I try to avoid coupling infrastructure migration with product behavior changes. If risk cannot be split, I call it out in the PR, add verification notes, and make rollback explicit.",
    codeExample: `npm ci
npm run build
npm test`,
    commonMistakes: ["No production build in CI", "huge mixed PRs", "silent CI bypasses", "migration branches drifting for weeks"],
    interviewerLooksFor: ["review hygiene", "quality gates", "rollback thinking", "release-risk awareness"],
  },
  {
    topic: "behavioral",
    title: "Behavioral Collaboration",
    conciseExplanation: "Atolls-style frontend work involves collaboration with PMs, designers, backend engineers, and reviewers. Strong answers show ownership, evidence, empathy, tradeoffs, and follow-through.",
    interviewPhrasing: "I frame disagreements around shared product outcomes, bring evidence, offer alternatives, and make sure the final decision is documented and supported even if it was not my first preference.",
    codeExample: `STAR:
Situation: What was happening?
Task: What were you responsible for?
Action: What did you do specifically?
Result: What changed and what did you learn?`,
    commonMistakes: ["Blaming other roles", "vague team-only answers", "no measurable result", "not owning follow-up"],
    interviewerLooksFor: ["communication", "ownership", "coachability", "judgment under ambiguity"],
  },
];
