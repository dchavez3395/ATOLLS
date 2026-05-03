import type { Difficulty, Topic, TopicMeta } from "./types";

export const difficultyLabels: Record<Difficulty, string> = {
  junior: "Junior",
  mid: "Mid",
  senior: "Senior",
};

export const topics: TopicMeta[] = [
  { id: "vue-composition-api", label: "Vue 3 / Composition API", shortLabel: "Vue 3", accent: "#2563eb" },
  { id: "vue-migration", label: "Vue 2 to Vue 3 Migration", shortLabel: "Migration", accent: "#0f766e" },
  { id: "vite-webpack", label: "Webpack to Vite", shortLabel: "Vite", accent: "#7c3aed" },
  { id: "typescript-javascript", label: "TypeScript / Modern JavaScript", shortLabel: "TS/JS", accent: "#c2410c" },
  { id: "graphql-apollo", label: "GraphQL / Apollo Client", shortLabel: "GraphQL", accent: "#be123c" },
  { id: "pinia-state", label: "Pinia / State Management", shortLabel: "Pinia", accent: "#15803d" },
  { id: "testing", label: "Vitest / Vue Test Utils", shortLabel: "Testing", accent: "#9333ea" },
  { id: "browser-performance", label: "Browser Rendering / Performance", shortLabel: "Performance", accent: "#0369a1" },
  { id: "css-responsive", label: "CSS Architecture / Responsive UI", shortLabel: "CSS", accent: "#ca8a04" },
  { id: "frontend-architecture", label: "Frontend Architecture", shortLabel: "Architecture", accent: "#334155" },
  { id: "ui-ux", label: "Shopping UI / UX Judgment", shortLabel: "UI/UX", accent: "#db2777" },
  { id: "git-cicd", label: "Git Workflows / CI/CD", shortLabel: "Git/CI", accent: "#475569" },
  { id: "behavioral", label: "Behavioral Collaboration", shortLabel: "Behavioral", accent: "#64748b" },
];

export const topicLabels = topics.reduce(
  (labels, topic) => ({ ...labels, [topic.id]: topic.label }),
  {} as Record<Topic, string>,
);

export const technicalTopics = topics.filter((topic) => topic.id !== "behavioral");

export const difficultyOptions: Difficulty[] = ["junior", "mid", "senior"];
