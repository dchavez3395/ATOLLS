<script setup lang="ts">
import { computed, ref, watch } from "vue";
import CodeBlock from "@/components/CodeBlock.vue";
import FilterControls from "@/components/FilterControls.vue";
import { codeExercises, topicLabels } from "@/data";
import type { Difficulty, Topic } from "@/data";
import { filterCodeExercises } from "@/utils/filtering";

const topic = ref<Topic | "all">("all");
const difficulty = ref<Difficulty | "all">("all");
const selectedId = ref(codeExercises[0]?.id ?? "");
const showSolution = ref(false);
const showHints = ref(false);

const filteredExercises = computed(() => filterCodeExercises(codeExercises, { topic: topic.value, difficulty: difficulty.value }));
const selectedExercise = computed(() => filteredExercises.value.find((exercise) => exercise.id === selectedId.value) ?? filteredExercises.value[0]);

watch(filteredExercises, (next) => {
  selectedId.value = next[0]?.id ?? "";
  showSolution.value = false;
  showHints.value = false;
});

watch(selectedId, () => {
  showSolution.value = false;
  showHints.value = false;
});
</script>

<template>
  <section class="page">
    <header class="page-header">
      <p>Code exercise mode</p>
      <h1>Practice migrations, composables, tests, GraphQL, accessibility, and performance fixes.</h1>
    </header>

    <FilterControls v-model:topic="topic" v-model:difficulty="difficulty" />

    <div class="layout">
      <aside class="exercise-list" aria-label="Code exercises">
        <button
          v-for="exercise in filteredExercises"
          :key="exercise.id"
          type="button"
          :class="{ active: selectedExercise?.id === exercise.id }"
          @click="selectedId = exercise.id"
        >
          <strong>{{ exercise.title }}</strong>
          <span>{{ topicLabels[exercise.topic] }} · {{ exercise.difficulty }}</span>
        </button>
      </aside>

      <article v-if="selectedExercise" class="exercise">
        <p class="meta">{{ topicLabels[selectedExercise.topic] }} · {{ selectedExercise.difficulty }}</p>
        <h2>{{ selectedExercise.title }}</h2>
        <p>{{ selectedExercise.prompt }}</p>

        <CodeBlock label="Starter code" :code="selectedExercise.starterCode" />

        <div class="actions">
          <button type="button" @click="showHints = !showHints">{{ showHints ? "Hide hints" : "Show hints" }}</button>
          <button type="button" @click="showSolution = !showSolution">{{ showSolution ? "Hide solution" : "Reveal solution" }}</button>
        </div>

        <section v-if="showHints" class="panel">
          <h3>Hints</h3>
          <ul>
            <li v-for="hint in selectedExercise.hints" :key="hint">{{ hint }}</li>
          </ul>
        </section>

        <CodeBlock v-if="showSolution" label="Expected solution" :code="selectedExercise.expectedSolution" />

        <section class="panel">
          <h3>Evaluation criteria</h3>
          <ul>
            <li v-for="criterion in selectedExercise.evaluationCriteria" :key="criterion">{{ criterion }}</li>
          </ul>
        </section>

        <section class="panel">
          <h3>Explanation</h3>
          <p>{{ selectedExercise.explanation }}</p>
          <h3>Common mistakes</h3>
          <ul>
            <li v-for="mistake in selectedExercise.commonMistakes" :key="mistake">{{ mistake }}</li>
          </ul>
          <h3>Interviewer follow-ups</h3>
          <ul>
            <li v-for="followUp in selectedExercise.interviewerFollowUps" :key="followUp">{{ followUp }}</li>
          </ul>
        </section>
      </article>
    </div>
  </section>
</template>

<style scoped>
.page,
.exercise,
.panel {
  display: grid;
  gap: 1rem;
}

.page-header p,
.page-header h1,
.exercise p,
.meta {
  margin: 0;
}

.page-header p,
.meta {
  color: var(--muted);
}

.page-header h1 {
  max-width: 66rem;
  font-size: clamp(1.6rem, 1.2rem + 1.4vw, 2.4rem);
  line-height: 1.12;
}

.layout {
  display: grid;
  grid-template-columns: minmax(15rem, 23rem) minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.exercise-list {
  position: sticky;
  top: 1rem;
  display: grid;
  gap: 0.45rem;
  max-height: calc(100vh - 2rem);
  overflow: auto;
}

.exercise-list button {
  display: grid;
  gap: 0.25rem;
  padding: 0.75rem;
  text-align: left;
  background: #fff;
  border: 1px solid var(--line);
}

.exercise-list button.active {
  border-color: var(--primary);
  box-shadow: inset 0 0 0 1px var(--primary);
}

.exercise-list span,
.panel {
  color: var(--muted);
}

.exercise {
  padding: 1.25rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
}

.exercise h2,
.panel h3,
.panel p {
  margin: 0;
}

.actions {
  display: flex;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.actions button {
  min-height: 2.5rem;
  padding: 0.55rem 0.85rem;
  color: #fff;
  background: var(--primary);
  border: 0;
  font-weight: 800;
}

.panel {
  padding: 1rem;
  background: #f8fafc;
  border: 1px solid var(--line);
  border-radius: 8px;
}

.panel ul {
  margin: 0;
  padding-left: 1.1rem;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .exercise-list {
    position: static;
    max-height: 22rem;
  }
}
</style>
