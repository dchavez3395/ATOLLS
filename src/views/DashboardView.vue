<script setup lang="ts">
import { computed } from "vue";
import MetricTile from "@/components/MetricTile.vue";
import ProgressBar from "@/components/ProgressBar.vue";
import { codeExercises, multipleChoiceQuestions, scenarioQuestions, topicLabels, topics } from "@/data";
import { useProgressStore } from "@/stores/progress";

const progress = useProgressStore();
const totalQuestions = multipleChoiceQuestions.length + codeExercises.length + scenarioQuestions.length;

const countsByTopic = computed(() =>
  topics
    .map((topic) => ({
      ...topic,
      count:
        multipleChoiceQuestions.filter((question) => question.topic === topic.id).length +
        codeExercises.filter((exercise) => exercise.topic === topic.id).length +
        scenarioQuestions.filter((scenario) => scenario.topic === topic.id).length,
    }))
    .filter((topic) => topic.count > 0),
);

const recommendedTopicLabel = computed(() => topicLabels[progress.recommendedTopic]);
</script>

<template>
  <section class="page">
    <header class="hero">
      <div>
        <p class="eyebrow">Atolls frontend screen prep</p>
        <h1>Practice Vue migration, product UI, GraphQL, testing, and live-case judgment.</h1>
      </div>
      <RouterLink to="/mock-interview">Start mock interview</RouterLink>
    </header>

    <div class="metrics">
      <MetricTile label="Total practice items" :value="totalQuestions" detail="MCQ, code, and scenario prompts" />
      <MetricTile label="Multiple choice" :value="multipleChoiceQuestions.length" detail="Judgment-heavy technical questions" />
      <MetricTile label="Completed MCQs" :value="progress.completedCount" tone="success" detail="Stored locally" />
      <MetricTile label="Recommended next" :value="recommendedTopicLabel" tone="warning" detail="Based on misses and progress" />
    </div>

    <ProgressBar :value="progress.completedCount" :max="multipleChoiceQuestions.length" label="Multiple-choice completion" />

    <section class="dashboard-grid">
      <article class="panel">
        <h2>Questions by topic</h2>
        <div class="topic-list">
          <div v-for="topic in countsByTopic" :key="topic.id" class="topic-row">
            <span :style="{ backgroundColor: topic.accent }" aria-hidden="true" />
            <strong>{{ topic.label }}</strong>
            <em>{{ topic.count }}</em>
          </div>
        </div>
      </article>

      <article class="panel">
        <h2>Weak areas</h2>
        <div v-if="progress.weakAreas.length" class="weak-list">
          <div v-for="area in progress.weakAreas" :key="area.topic">
            <strong>{{ topicLabels[area.topic] }}</strong>
            <span>{{ area.misses }} missed answer{{ area.misses === 1 ? "" : "s" }}</span>
          </div>
        </div>
        <p v-else class="muted">Answer a few quiz questions to build a weak-topic profile.</p>
      </article>
    </section>
  </section>
</template>

<style scoped>
.page {
  display: grid;
  gap: 1.25rem;
}

.hero {
  display: flex;
  gap: 1rem;
  align-items: end;
  justify-content: space-between;
  padding: 1.5rem;
  color: #fff;
  background: linear-gradient(135deg, #0f766e, #334155 55%, #c2410c);
  border-radius: 8px;
}

.eyebrow {
  margin: 0 0 0.45rem;
  opacity: 0.86;
  text-transform: uppercase;
  font-size: 0.78rem;
  font-weight: 800;
}

h1,
h2,
p {
  margin: 0;
}

h1 {
  max-width: 58rem;
  font-size: clamp(1.7rem, 1.2rem + 2vw, 3.1rem);
  line-height: 1.08;
}

.hero a {
  flex: 0 0 auto;
  padding: 0.75rem 1rem;
  color: #10312f;
  background: #ccfbf1;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 800;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(18rem, 0.8fr);
  gap: 1rem;
}

.panel {
  display: grid;
  gap: 1rem;
  padding: 1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
}

.topic-list,
.weak-list {
  display: grid;
  gap: 0.65rem;
}

.topic-row,
.weak-list div {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0.65rem;
  align-items: center;
  padding: 0.65rem;
  background: #f8fafc;
  border-radius: 6px;
}

.topic-row span {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 999px;
}

.topic-row em,
.weak-list span,
.muted {
  color: var(--muted);
  font-style: normal;
}

@media (max-width: 960px) {
  .metrics,
  .dashboard-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 700px) {
  .hero {
    align-items: stretch;
    flex-direction: column;
  }

  .metrics,
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
</style>
