<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import CodeBlock from "@/components/CodeBlock.vue";
import { studyGuideSections, topicLabels } from "@/data";
import type { Topic } from "@/data";

type SectionAudioId = "concise" | "interview" | "code" | "mistakes" | "signals";

const selectedTopic = ref<Topic>(studyGuideSections[0].topic);
const activeAudioKey = ref<string | null>(null);
const speechSupported =
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  typeof SpeechSynthesisUtterance !== "undefined";

const selectedSection = computed(
  () => studyGuideSections.find((section) => section.topic === selectedTopic.value) ?? studyGuideSections[0],
);

const audioTextById = computed<Record<SectionAudioId, string>>(() => {
  const section = selectedSection.value;

  return {
    concise: `Concise explanation. ${section.conciseExplanation}`,
    interview: `Interview phrasing. ${section.interviewPhrasing}`,
    code: `Code example. ${section.codeExample}`,
    mistakes: `Common mistakes. ${toSpokenList(section.commonMistakes)}`,
    signals: `What interviewers are looking for. ${toSpokenList(section.interviewerLooksFor)}`,
  };
});

function toSpokenList(items: string[]) {
  return items.map((item, index) => `${index + 1}. ${item}`).join(". ");
}

function audioKey(id: SectionAudioId) {
  return `${selectedSection.value.topic}:${id}`;
}

function isAudioActive(id: SectionAudioId) {
  return activeAudioKey.value === audioKey(id);
}

function audioButtonLabel(id: SectionAudioId, label: string) {
  return isAudioActive(id) ? `Stop ${label} audio` : `Play ${label} audio`;
}

function stopAudio() {
  if (speechSupported) {
    window.speechSynthesis.cancel();
  }

  activeAudioKey.value = null;
}

function toggleAudio(id: SectionAudioId) {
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

watch(selectedTopic, stopAudio);
onBeforeUnmount(stopAudio);
</script>

<template>
  <section class="page">
    <header class="page-header">
      <p>Condensed technical notes</p>
      <h1>Use these talking points to turn implementation knowledge into interview-ready explanations.</h1>
    </header>

    <div class="layout">
      <aside class="topic-nav" aria-label="Study topics">
        <button
          v-for="section in studyGuideSections"
          :key="section.topic"
          type="button"
          :class="{ active: selectedTopic === section.topic }"
          @click="selectedTopic = section.topic"
        >
          {{ topicLabels[section.topic] }}
        </button>
      </aside>

      <article class="guide">
        <p class="meta">{{ topicLabels[selectedSection.topic] }}</p>
        <h2>{{ selectedSection.title }}</h2>

        <section class="audio-section" :class="{ speaking: isAudioActive('concise') }">
          <div class="section-heading">
            <h3>Concise explanation</h3>
            <button
              type="button"
              class="audio-button"
              :class="{ active: isAudioActive('concise') }"
              :disabled="!speechSupported"
              :aria-label="audioButtonLabel('concise', 'Concise explanation')"
              :title="audioButtonLabel('concise', 'Concise explanation')"
              @click="toggleAudio('concise')"
            >
              <span class="audio-icon" aria-hidden="true"></span>
            </button>
          </div>
          <p>{{ selectedSection.conciseExplanation }}</p>
        </section>

        <section class="audio-section" :class="{ speaking: isAudioActive('interview') }">
          <div class="section-heading">
            <h3>Interview phrasing</h3>
            <button
              type="button"
              class="audio-button"
              :class="{ active: isAudioActive('interview') }"
              :disabled="!speechSupported"
              :aria-label="audioButtonLabel('interview', 'Interview phrasing')"
              :title="audioButtonLabel('interview', 'Interview phrasing')"
              @click="toggleAudio('interview')"
            >
              <span class="audio-icon" aria-hidden="true"></span>
            </button>
          </div>
          <p>{{ selectedSection.interviewPhrasing }}</p>
        </section>

        <section class="audio-section" :class="{ speaking: isAudioActive('code') }">
          <div class="section-heading">
            <h3>Code example</h3>
            <button
              type="button"
              class="audio-button"
              :class="{ active: isAudioActive('code') }"
              :disabled="!speechSupported"
              :aria-label="audioButtonLabel('code', 'Code example')"
              :title="audioButtonLabel('code', 'Code example')"
              @click="toggleAudio('code')"
            >
              <span class="audio-icon" aria-hidden="true"></span>
            </button>
          </div>
          <CodeBlock :code="selectedSection.codeExample" />
        </section>

        <section class="audio-section" :class="{ speaking: isAudioActive('mistakes') }">
          <div class="section-heading">
            <h3>Common mistakes</h3>
            <button
              type="button"
              class="audio-button"
              :class="{ active: isAudioActive('mistakes') }"
              :disabled="!speechSupported"
              :aria-label="audioButtonLabel('mistakes', 'Common mistakes')"
              :title="audioButtonLabel('mistakes', 'Common mistakes')"
              @click="toggleAudio('mistakes')"
            >
              <span class="audio-icon" aria-hidden="true"></span>
            </button>
          </div>
          <ul>
            <li v-for="mistake in selectedSection.commonMistakes" :key="mistake">{{ mistake }}</li>
          </ul>
        </section>

        <section class="audio-section" :class="{ speaking: isAudioActive('signals') }">
          <div class="section-heading">
            <h3>What interviewers are looking for</h3>
            <button
              type="button"
              class="audio-button"
              :class="{ active: isAudioActive('signals') }"
              :disabled="!speechSupported"
              :aria-label="audioButtonLabel('signals', 'What interviewers are looking for')"
              :title="audioButtonLabel('signals', 'What interviewers are looking for')"
              @click="toggleAudio('signals')"
            >
              <span class="audio-icon" aria-hidden="true"></span>
            </button>
          </div>
          <ul>
            <li v-for="signal in selectedSection.interviewerLooksFor" :key="signal">{{ signal }}</li>
          </ul>
        </section>
      </article>
    </div>
  </section>
</template>

<style scoped>
.page,
.guide,
.guide section {
  display: grid;
  gap: 1rem;
}

.page-header p,
.page-header h1,
.guide h2,
.guide h3,
.guide p,
.meta {
  margin: 0;
}

.page-header p,
.meta {
  color: var(--muted);
}

.page-header h1 {
  max-width: 68rem;
  font-size: clamp(1.6rem, 1.2rem + 1.4vw, 2.4rem);
  line-height: 1.12;
}

.layout {
  display: grid;
  grid-template-columns: minmax(14rem, 20rem) minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.topic-nav {
  position: sticky;
  top: 1rem;
  display: grid;
  gap: 0.4rem;
}

.topic-nav button {
  padding: 0.7rem;
  text-align: left;
  background: #fff;
  border: 1px solid var(--line);
}

.topic-nav button.active {
  color: #fff;
  background: var(--primary);
  border-color: var(--primary);
}

.guide {
  padding: 1.25rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
}

.audio-section {
  padding-left: 0.75rem;
  border-left: 3px solid transparent;
}

.audio-section + .audio-section {
  padding-top: 1rem;
  border-top: 1px solid var(--line);
}

.audio-section.speaking {
  border-left-color: var(--primary);
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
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

.guide ul {
  margin: 0;
  padding-left: 1.1rem;
}

@media (max-width: 820px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .topic-nav {
    position: static;
  }
}
</style>
