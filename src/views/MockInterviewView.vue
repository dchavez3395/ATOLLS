<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import CodeBlock from "@/components/CodeBlock.vue";
import QuestionCard from "@/components/QuestionCard.vue";
import { topicLabels } from "@/data";
import { useProgressStore } from "@/stores/progress";
import { createMockInterview, scoreMockInterview, weakTopicsForSession, type MockInterviewSession } from "@/utils/mockInterview";

const progress = useProgressStore();
const session = ref<MockInterviewSession>(createMockInterview("atolls-session"));
const answers = ref<Record<string, number>>({});
const revealed = ref<string[]>([]);
const elapsedSeconds = ref(0);
let timerId: number | undefined;

const score = computed(() => scoreMockInterview(session.value, answers.value));
const weakTopics = computed(() => weakTopicsForSession(session.value, answers.value));
const timerLabel = computed(() => {
  const minutes = Math.floor(elapsedSeconds.value / 60).toString().padStart(2, "0");
  const seconds = (elapsedSeconds.value % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
});

function newSession() {
  session.value = createMockInterview(new Date().toISOString());
  answers.value = {};
  revealed.value = [];
  elapsedSeconds.value = 0;
}

function answer(questionId: string, index: number) {
  answers.value = { ...answers.value, [questionId]: index };
}

function toggleReveal(id: string) {
  revealed.value = revealed.value.includes(id) ? revealed.value.filter((item) => item !== id) : [...revealed.value, id];
}

function finish() {
  progress.recordMockInterview(score.value.correct, score.value.total);
  for (const question of session.value.multipleChoice) {
    if (answers.value[question.id] !== undefined) {
      progress.answerQuestion(question, answers.value[question.id]);
    }
  }
}

onMounted(() => {
  timerId = window.setInterval(() => {
    elapsedSeconds.value += 1;
  }, 1000);
});

onUnmounted(() => {
  if (timerId) window.clearInterval(timerId);
});
</script>

<template>
  <section class="page">
    <header class="page-header">
      <div>
        <p>Randomized interview simulator</p>
        <h1>Answer five MCQs, two code prompts, two scenarios, and one behavioral question.</h1>
      </div>
      <div class="timer" aria-label="Timer">{{ timerLabel }}</div>
    </header>

    <div class="scorebar">
      <strong>Score: {{ score.correct }} / {{ score.total }} · {{ score.percent }}%</strong>
      <button type="button" @click="finish">Save attempt</button>
      <button type="button" class="ghost" @click="newSession">New random set</button>
    </div>

    <section class="section">
      <h2>Multiple choice</h2>
      <QuestionCard
        v-for="question in session.multipleChoice"
        :key="question.id"
        :question="question"
        :selected-index="answers[question.id]"
        :reveal="revealed.includes(question.id)"
        @answer="answer(question.id, $event)"
      />
      <button v-for="question in session.multipleChoice" :key="`${question.id}-reveal`" type="button" class="reveal" @click="toggleReveal(question.id)">
        {{ revealed.includes(question.id) ? "Hide" : "Reveal" }} {{ question.id }}
      </button>
    </section>

    <section class="section">
      <h2>Code prompts</h2>
      <article v-for="exercise in session.codeExercises" :key="exercise.id" class="prompt-card">
        <p class="meta">{{ topicLabels[exercise.topic] }} · {{ exercise.difficulty }}</p>
        <h3>{{ exercise.title }}</h3>
        <p>{{ exercise.prompt }}</p>
        <CodeBlock label="Starter code" :code="exercise.starterCode" />
        <button type="button" @click="toggleReveal(exercise.id)">
          {{ revealed.includes(exercise.id) ? "Hide solution" : "Reveal solution" }}
        </button>
        <CodeBlock v-if="revealed.includes(exercise.id)" label="Expected solution" :code="exercise.expectedSolution" />
      </article>
    </section>

    <section class="section">
      <h2>Scenario prompts</h2>
      <article v-for="scenario in session.scenarios" :key="scenario.id" class="prompt-card">
        <p class="meta">{{ topicLabels[scenario.topic] }} · {{ scenario.difficulty }}</p>
        <h3>{{ scenario.prompt }}</h3>
        <button type="button" @click="toggleReveal(scenario.id)">
          {{ revealed.includes(scenario.id) ? "Hide guide" : "Reveal guide" }}
        </button>
        <p v-if="revealed.includes(scenario.id)">{{ scenario.strongAnswer }}</p>
      </article>
    </section>

    <section class="section">
      <h2>Behavioral question</h2>
      <article class="prompt-card">
        <h3>{{ session.behavioral.prompt }}</h3>
        <button type="button" @click="toggleReveal(session.behavioral.id)">
          {{ revealed.includes(session.behavioral.id) ? "Hide STAR answer" : "Reveal STAR answer" }}
        </button>
        <div v-if="revealed.includes(session.behavioral.id)" class="star">
          <p><strong>Situation:</strong> {{ session.behavioral.starAnswer.situation }}</p>
          <p><strong>Task:</strong> {{ session.behavioral.starAnswer.task }}</p>
          <p><strong>Action:</strong> {{ session.behavioral.starAnswer.action }}</p>
          <p><strong>Result:</strong> {{ session.behavioral.starAnswer.result }}</p>
        </div>
      </article>
    </section>

    <section class="section">
      <h2>Weak-topic summary</h2>
      <div class="weak-grid">
        <span v-for="weakTopic in weakTopics" :key="weakTopic.topic">
          {{ topicLabels[weakTopic.topic] }} · {{ weakTopic.count }}
        </span>
      </div>
    </section>
  </section>
</template>

<style scoped>
.page,
.section,
.prompt-card,
.star {
  display: grid;
  gap: 1rem;
}

.page-header,
.scorebar {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
}

.page-header p,
.page-header h1,
.section h2,
.prompt-card h3,
.prompt-card p,
.star p,
.meta {
  margin: 0;
}

.page-header p,
.meta {
  color: var(--muted);
}

.page-header h1 {
  max-width: 60rem;
  font-size: clamp(1.6rem, 1.2rem + 1.4vw, 2.4rem);
  line-height: 1.12;
}

.timer {
  min-width: 7rem;
  padding: 0.8rem 1rem;
  text-align: center;
  color: #fff;
  background: #17202a;
  border-radius: 8px;
  font-weight: 900;
  font-size: 1.4rem;
}

.scorebar,
.section,
.prompt-card {
  padding: 1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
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

.ghost,
.reveal {
  color: var(--ink);
  background: #fff;
  border: 1px solid var(--line);
}

.weak-grid {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.weak-grid span {
  padding: 0.4rem 0.65rem;
  background: #f8fafc;
  border: 1px solid var(--line);
  border-radius: 999px;
}

@media (max-width: 760px) {
  .page-header,
  .scorebar {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
