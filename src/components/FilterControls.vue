<script setup lang="ts">
import { difficultyLabels, difficultyOptions, technicalTopics } from "@/data";
import type { Difficulty, Topic } from "@/data";

defineProps<{
  topic: Topic | "all";
  difficulty: Difficulty | "all";
  includeBehavioral?: boolean;
}>();

const emit = defineEmits<{
  "update:topic": [value: Topic | "all"];
  "update:difficulty": [value: Difficulty | "all"];
}>();

const availableTopics = technicalTopics;
</script>

<template>
  <form class="filters" aria-label="Practice filters">
    <label>
      <span>Topic</span>
      <select :value="topic" @change="emit('update:topic', ($event.target as HTMLSelectElement).value as Topic | 'all')">
        <option value="all">All topics</option>
        <option v-for="item in availableTopics" :key="item.id" :value="item.id">
          {{ item.label }}
        </option>
        <option v-if="includeBehavioral" value="behavioral">Behavioral Collaboration</option>
      </select>
    </label>
    <label>
      <span>Difficulty</span>
      <select :value="difficulty" @change="emit('update:difficulty', ($event.target as HTMLSelectElement).value as Difficulty | 'all')">
        <option value="all">All levels</option>
        <option v-for="item in difficultyOptions" :key="item" :value="item">
          {{ difficultyLabels[item] }}
        </option>
      </select>
    </label>
  </form>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  padding: 1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
}

label {
  display: grid;
  gap: 0.35rem;
  color: var(--muted);
  font-size: 0.9rem;
}

select {
  width: 100%;
  padding: 0.65rem 0.75rem;
  color: var(--ink);
  background: #fff;
  border: 1px solid var(--line);
}

@media (max-width: 620px) {
  .filters {
    grid-template-columns: 1fr;
  }
}
</style>
