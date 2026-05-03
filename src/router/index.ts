import { createRouter, createWebHistory } from "vue-router";
import DashboardView from "@/views/DashboardView.vue";

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", name: "dashboard", component: DashboardView },
    { path: "/quiz", name: "quiz", component: () => import("@/views/QuizView.vue") },
    { path: "/code-practice", name: "code-practice", component: () => import("@/views/CodePracticeView.vue") },
    { path: "/scenarios", name: "scenarios", component: () => import("@/views/ScenariosView.vue") },
    { path: "/live-case", name: "live-case", component: () => import("@/views/LiveCaseView.vue") },
    { path: "/study-guide", name: "study-guide", component: () => import("@/views/StudyGuideView.vue") },
    { path: "/mock-interview", name: "mock-interview", component: () => import("@/views/MockInterviewView.vue") },
  ],
});
