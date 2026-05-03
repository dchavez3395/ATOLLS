<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { MultipleChoiceQuestion } from "@/data";

type QuestionAudioId = "prompt" | "choices" | "explanation";

const props = defineProps<{
  question: MultipleChoiceQuestion;
  selectedIndex?: number;
  reveal: boolean;
}>();

const emit = defineEmits<{ answer: [index: number] }>();
const activeAudioKey = ref<string | null>(null);
const speechSupported =
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  typeof SpeechSynthesisUtterance !== "undefined";

const audioTextById = computed<Record<QuestionAudioId, string>>(() => ({
  prompt: `Question. ${props.question.question}`,
  choices: `Answer choices. ${props.question.options
    .map((option, index) => `${String.fromCharCode(65 + index)}. ${option}`)
    .join(". ")}`,
  explanation: `Explanation. ${props.question.explanation}. Common mistakes. ${toSpokenList(
    props.question.commonMistakes,
  )}. Interview signal. ${props.question.interviewSignal}`,
}));

function optionClass(index: number) {
  if (!props.reveal) return { selected: props.selectedIndex === index };
  return {
    selected: props.selectedIndex === index,
    correct: index === props.question.correctAnswerIndex,
    wrong: props.selectedIndex === index && index !== props.question.correctAnswerIndex,
  };
}

function toSpokenList(items: string[]) {
  return items.map((item, index) => `${index + 1}. ${item}`).join(". ");
}

function audioKey(id: QuestionAudioId) {
  return `${props.question.id}:${id}`;
}

function isAudioActive(id: QuestionAudioId) {
  return activeAudioKey.value === audioKey(id);
}

function audioButtonLabel(id: QuestionAudioId, label: string) {
  return isAudioActive(id) ? `Stop ${label} audio` : `Play ${label} audio`;
}

function stopAudio() {
  if (speechSupported) {
    window.speechSynthesis.cancel();
  }

  activeAudioKey.value = null;
}

function toggleAudio(id: QuestionAudioId) {
  if (!speechSupported) {
    return;
  }

  const key = audioKey(id);

  if (activeAudioKey.value === key) {
    stopAudio();
    return;
  }

  if (activeAudioKey.value) {
    window.speechSynthesis.cancel();
  }

  const utterance = new SpeechSynthesisUtterance(audioTextById.value[id]);
  utterance.rate = 0.95;
  utterance.pitch = 1;
  utterance.onend = () => {
    if (activeAudioKey.value === key) {
      activeAudioKey.value = null;
    }
  };
  utterance.onerror = () => {
    if (activeAudioKey.value === key) {
      activeAudioKey.value = null;
    }
  };

  activeAudioKey.value = key;
  window.speechSynthesis.speak(utterance);
}

watch(() => props.question.id, stopAudio);
onBeforeUnmount(stopAudio);
</script>

<template>
  <article class="question-card">
    <p class="meta">{{ question.topic }} · {{ question.difficulty }}</p>
    <div class="audio-heading">
      <h2>{{ question.question }}</h2>
      <button
        type="button"
        class="audio-button"
        :class="{ active: isAudioActive('prompt') }"
        :disabled="!speechSupported"
        :aria-label="audioButtonLabel('prompt', 'question')"
        :title="audioButtonLabel('prompt', 'question')"
        @click="toggleAudio('prompt')"
      >
        <span class="audio-icon" aria-hidden="true"></span>
      </button>
    </div>
    <div class="audio-heading compact">
      <h3>Answer choices</h3>
      <button
        type="button"
        class="audio-button"
        :class="{ active: isAudioActive('choices') }"
        :disabled="!speechSupported"
        :aria-label="audioButtonLabel('choices', 'answer choices')"
        :title="audioButtonLabel('choices', 'answer choices')"
        @click="toggleAudio('choices')"
      >
        <span class="audio-icon" aria-hidden="true"></span>
      </button>
    </div>
    <div class="options" role="radiogroup" :aria-label="question.question">
      <button
        v-for="(option, index) in question.options"
        :key="option"
        type="button"
        :class="optionClass(index)"
        :aria-pressed="selectedIndex === index"
        @click="emit('answer', index)"
      >
        <span>{{ String.fromCharCode(65 + index) }}</span>
        {{ option }}
      </button>
    </div>
    <section v-if="reveal" class="explanation" :class="{ speaking: isAudioActive('explanation') }">
      <div class="audio-heading compact">
        <h3>Explanation</h3>
        <button
          type="button"
          class="audio-button"
          :class="{ active: isAudioActive('explanation') }"
          :disabled="!speechSupported"
          :aria-label="audioButtonLabel('explanation', 'explanation')"
          :title="audioButtonLabel('explanation', 'explanation')"
          @click="toggleAudio('explanation')"
        >
          <span class="audio-icon" aria-hidden="true"></span>
        </button>
      </div>
      <p>{{ question.explanation }}</p>
      <h3>Common mistakes</h3>
      <ul>
        <li v-for="mistake in question.commonMistakes" :key="mistake">{{ mistake }}</li>
      </ul>
      <h3>Interview signal</h3>
      <p>{{ question.interviewSignal }}</p>
    </section>
  </article>
</template>

<style scoped>
.question-card {
  display: grid;
  gap: 1rem;
  padding: 1.25rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  box-shadow: var(--shadow);
}

.meta {
  margin: 0;
  color: var(--muted);
  font-size: 0.85rem;
  text-transform: capitalize;
}

h2,
h3,
p {
  margin: 0;
}

h2 {
  font-size: clamp(1.05rem, 1rem + 0.4vw, 1.35rem);
  line-height: 1.35;
}

.audio-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.audio-heading.compact {
  align-items: center;
}

.audio-button {
  display: inline-grid;
  flex: 0 0 auto;
  width: 2rem;
  height: 2rem;
  place-items: center;
  color: var(--primary);
  background: #fff;
  border: 1px solid var(--line);
}

.audio-button:hover:not(:disabled),
.audio-button.active {
  color: #fff;
  background: var(--primary);
  border-color: var(--primary);
}

.audio-button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.audio-icon {
  width: 0;
  height: 0;
  margin-left: 0.12rem;
  border-top: 0.42rem solid transparent;
  border-bottom: 0.42rem solid transparent;
  border-left: 0.58rem solid currentColor;
}

.audio-button.active .audio-icon {
  width: 0.62rem;
  height: 0.62rem;
  margin-left: 0;
  background: currentColor;
  border: 0;
  border-radius: 1px;
}

.options {
  display: grid;
  gap: 0.65rem;
}

.options button {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  width: 100%;
  min-height: 3rem;
  padding: 0.85rem;
  text-align: left;
  background: #fff;
  border: 1px solid var(--line);
}

.options span {
  display: inline-grid;
  flex: 0 0 1.6rem;
  place-items: center;
  width: 1.6rem;
  height: 1.6rem;
  color: white;
  background: #475569;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.8rem;
}

.options button.selected {
  border-color: var(--focus);
  box-shadow: inset 0 0 0 1px var(--focus);
}

.options button.correct {
  border-color: var(--success);
  background: #f0fdf4;
}

.options button.wrong {
  border-color: var(--danger);
  background: #fff1f2;
}

.explanation {
  display: grid;
  gap: 0.65rem;
  padding: 1rem;
  background: #f8fafc;
  border: 1px solid var(--line);
  border-left-width: 3px;
  border-radius: 8px;
}

.explanation.speaking {
  border-left-color: var(--primary);
}

.explanation h3 {
  font-size: 0.95rem;
}

.explanation ul {
  margin: 0;
  padding-left: 1.1rem;
}
</style>
