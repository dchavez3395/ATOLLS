<script setup lang="ts">
import { computed, ref } from "vue";
import FilterControls from "@/components/FilterControls.vue";
import { scenarioQuestions, topicLabels } from "@/data";
import type { Difficulty, Topic } from "@/data";
import { filterScenarioQuestions } from "@/utils/filtering";

const topic = ref<Topic | "all">("all");
const difficulty = ref<Difficulty | "all">("all");
const revealed = ref<string[]>([]);
const filteredScenarios = computed(() => filterScenarioQuestions(scenarioQuestions, { topic: topic.value, difficulty: difficulty.value }));

function toggleReveal(id: string) {
  revealed.value = revealed.value.includes(id) ? revealed.value.filter((item) => item !== id) : [...revealed.value, id];
}
</script>

<template>
  <section class="page">
    <header class="page-header">
      <p>Open-ended scenario mode</p>
      <h1>Practice explaining decisions, tradeoffs, and collaboration in realistic frontend situations.</h1>
    </header>

    <FilterControls v-model:topic="topic" v-model:difficulty="difficulty" include-behavioral />

    <div class="scenario-grid">
      <article v-for="scenario in filteredScenarios" :key="scenario.id" class="scenario">
        <p class="meta">{{ topicLabels[scenario.topic] }} · {{ scenario.difficulty }}</p>
        <h2>{{ scenario.prompt }}</h2>
        <button type="button" @click="toggleReveal(scenario.id)">
          {{ revealed.includes(scenario.id) ? "Hide answer guide" : "Reveal answer guide" }}
        </button>
        <section v-if="revealed.includes(scenario.id)" class="answer">
          <h3>Strong answer</h3>
          <p>{{ scenario.strongAnswer }}</p>
          <h3>Weak answer</h3>
          <p>{{ scenario.weakAnswer }}</p>
          <h3>Follow-ups</h3>
          <ul>
            <li v-for="followUp in scenario.followUps" :key="followUp">{{ followUp }}</li>
          </ul>
          <h3>Evaluation criteria</h3>
          <ul>
            <li v-for="criterion in scenario.evaluationCriteria" :key="criterion">{{ criterion }}</li>
          </ul>
        </section>
      </article>
    </div>
  </section>
</template>

<style scoped>
.page,
.scenario,
.answer {
  display: grid;
  gap: 1rem;
}

.page-header p,
.page-header h1,
.scenario h2,
.scenario p,
.answer h3 {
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

.scenario-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr));
  gap: 1rem;
}

.scenario {
  align-content: start;
  padding: 1.1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  box-shadow: var(--shadow);
}

.scenario h2 {
  font-size: 1.1rem;
  line-height: 1.35;
}

button {
  justify-self: start;
  min-height: 2.45rem;
  padding: 0.55rem 0.85rem;
  color: #fff;
  background: var(--primary);
  border: 0;
  font-weight: 800;
}

.answer {
  padding: 1rem;
  background: #f8fafc;
  border: 1px solid var(--line);
  border-radius: 8px;
}

.answer ul {
  margin: 0;
  padding-left: 1.1rem;
}

@media (max-width: 620px) {
  .scenario-grid {
    grid-template-columns: 1fr;
  }
}
</style>
