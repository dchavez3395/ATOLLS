<script setup lang="ts">
import { computed, ref, watch } from "vue";
import FilterControls from "@/components/FilterControls.vue";
import MetricTile from "@/components/MetricTile.vue";
import QuestionCard from "@/components/QuestionCard.vue";
import { multipleChoiceQuestions, topicLabels } from "@/data";
import type { Difficulty, Topic } from "@/data";
import { useProgressStore } from "@/stores/progress";
import { filterMultipleChoiceQuestions, scoreAnswers } from "@/utils/filtering";

type PagerItem = number | "gap";

const progress = useProgressStore();
const topic = ref<Topic | "all">("all");
const difficulty = ref<Difficulty | "all">("all");
const currentIndex = ref(0);
const revealedIds = ref<string[]>([]);

const filteredQuestions = computed(() => filterMultipleChoiceQuestions(multipleChoiceQuestions, { topic: topic.value, difficulty: difficulty.value }));
const currentQuestion = computed(() => filteredQuestions.value[currentIndex.value]);
const currentPage = computed(() => currentIndex.value + 1);
const score = computed(() => scoreAnswers(filteredQuestions.value, progress.quizAnswers));
const selectedIndex = computed(() => (currentQuestion.value ? progress.quizAnswers[currentQuestion.value.id] : undefined));
const pagerItems = computed(() => buildPagerItems(filteredQuestions.value.length, currentPage.value));

watch([topic, difficulty], () => {
  currentIndex.value = 0;
  revealedIds.value = [];
});

function answer(index: number) {
  if (!currentQuestion.value) return;
  progress.answerQuestion(currentQuestion.value, index);
}

function revealCurrent() {
  if (currentQuestion.value && !revealedIds.value.includes(currentQuestion.value.id)) {
    revealedIds.value = [...revealedIds.value, currentQuestion.value.id];
  }
}

function goToPage(page: number) {
  currentIndex.value = page - 1;
}

function buildPagerItems(total: number, current: number): PagerItem[] {
  if (total <= 9) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, total]);
  const windowRadius = 2;

  for (let page = current - windowRadius; page <= current + windowRadius; page += 1) {
    if (page >= 1 && page <= total) {
      pages.add(page);
    }
  }

  if (current <= 4) {
    for (let page = 2; page <= 6; page += 1) {
      pages.add(page);
    }
  }

  if (current >= total - 3) {
    for (let page = total - 5; page < total; page += 1) {
      pages.add(page);
    }
  }

  return [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b)
    .reduce<PagerItem[]>((items, page) => {
      const previous = items[items.length - 1];
      if (typeof previous === "number" && page - previous > 1) {
        items.push("gap");
      }

      items.push(page);
      return items;
    }, []);
}
</script>

<template>
  <section class="page">
    <header class="page-header">
      <div>
        <p>Multiple-choice quiz mode</p>
        <h1>Practice the edge cases interviewers use to separate syntax familiarity from judgment.</h1>
      </div>
    </header>

    <FilterControls v-model:topic="topic" v-model:difficulty="difficulty" />

    <div class="metrics">
      <MetricTile label="Filtered questions" :value="filteredQuestions.length" />
      <MetricTile label="Answered" :value="score.answered" />
      <MetricTile label="Correct" :value="score.correct" tone="success" />
      <MetricTile label="Score" :value="`${score.percent}%`" />
    </div>

    <div v-if="currentQuestion" class="quiz-layout">
      <aside class="question-pager" aria-label="Question pagination">
        <p class="pager-summary">Question {{ currentPage }} of {{ filteredQuestions.length }}</p>
        <div class="pager-controls">
          <button type="button" class="pager-arrow" :disabled="currentIndex === 0" aria-label="Previous question" @click="currentIndex -= 1">
            &lt;
          </button>
          <template v-for="(item, index) in pagerItems" :key="typeof item === 'number' ? `page-${item}` : `gap-${index}`">
            <span v-if="item === 'gap'" class="pager-gap" aria-hidden="true">...</span>
            <button
              v-else
              type="button"
              class="page-number"
              :class="{
                active: item === currentPage,
                answered: progress.quizAnswers[filteredQuestions[item - 1].id] !== undefined,
              }"
              :aria-current="item === currentPage ? 'page' : undefined"
              :aria-label="`Go to question ${item}`"
              @click="goToPage(item)"
            >
              {{ item }}
            </button>
          </template>
          <button
            type="button"
            class="pager-arrow"
            :disabled="currentIndex >= filteredQuestions.length - 1"
            aria-label="Next question"
            @click="currentIndex += 1"
          >
            &gt;
          </button>
        </div>
      </aside>

      <div class="quiz-main">
        <QuestionCard
          :question="currentQuestion"
          :selected-index="selectedIndex"
          :reveal="revealedIds.includes(currentQuestion.id)"
          @answer="answer"
        />
        <div class="actions">
          <button type="button" :disabled="currentIndex === 0" @click="currentIndex -= 1">Previous</button>
          <button type="button" @click="revealCurrent">Reveal answer</button>
          <button type="button" :disabled="currentIndex >= filteredQuestions.length - 1" @click="currentIndex += 1">Next</button>
        </div>
        <p class="topic-note">Current topic: {{ topicLabels[currentQuestion.topic] }}</p>
      </div>
    </div>

    <article v-else class="empty">
      <h2>No questions match the current filters.</h2>
      <p>Use a broader topic or difficulty selection.</p>
    </article>
  </section>
</template>

<style scoped>
.page,
.quiz-main {
  display: grid;
  gap: 1rem;
}

.page-header p,
.page-header h1,
.topic-note,
.empty h2,
.empty p {
  margin: 0;
}

.page-header p,
.topic-note,
.empty p {
  color: var(--muted);
}

.page-header h1 {
  max-width: 64rem;
  font-size: clamp(1.6rem, 1.2rem + 1.4vw, 2.4rem);
  line-height: 1.12;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.quiz-layout {
  display: grid;
  grid-template-columns: minmax(13rem, 17rem) minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.question-pager {
  position: sticky;
  top: 1rem;
  display: grid;
  gap: 0.65rem;
  padding: 0.85rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
}

.pager-summary {
  margin: 0;
  color: var(--muted);
  font-size: 0.9rem;
  font-weight: 800;
}

.pager-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  align-items: center;
}

.pager-arrow,
.page-number,
.actions button {
  min-height: 2.4rem;
  border: 1px solid var(--line);
  background: #fff;
}

.pager-arrow,
.page-number {
  display: inline-grid;
  place-items: center;
  min-width: 2.45rem;
  padding: 0 0.65rem;
  font-weight: 800;
}

.pager-arrow:disabled,
.actions button:disabled {
  color: #94a3b8;
  background: #e2e8f0;
}

.page-number.active {
  color: #fff;
  background: var(--primary);
  border-color: var(--primary);
}

.page-number.answered:not(.active) {
  background: #ecfdf5;
  border-color: #bbf7d0;
}

.pager-gap {
  display: inline-grid;
  min-width: 1.25rem;
  place-items: center;
  color: var(--muted);
  font-weight: 800;
}

.actions {
  display: flex;
  gap: 0.65rem;
  justify-content: space-between;
}

.actions button {
  padding: 0.55rem 0.85rem;
  font-weight: 800;
}

.empty {
  padding: 1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
}

@media (max-width: 820px) {
  .metrics,
  .quiz-layout {
    grid-template-columns: 1fr;
  }

  .question-pager {
    position: static;
  }
}

@media (max-width: 420px) {
  .pager-controls {
    gap: 0.35rem;
  }

  .pager-arrow,
  .page-number {
    min-width: 2.25rem;
    padding: 0 0.55rem;
  }

  .actions {
    display: grid;
    grid-template-columns: 1fr;
  }
}
</style>
