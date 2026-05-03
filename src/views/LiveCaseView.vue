<script setup lang="ts">
import CodeBlock from "@/components/CodeBlock.vue";
import ProductDiscoveryDemo from "@/components/ProductDiscoveryDemo.vue";
import { liveCaseChallenge } from "@/data";
</script>

<template>
  <section class="page">
    <header class="page-header">
      <p>60-minute live technical case</p>
      <h1>{{ liveCaseChallenge.prompt }}</h1>
    </header>

    <ProductDiscoveryDemo />

    <section class="panel">
      <h2>Time-box versions</h2>
      <div class="version-grid">
        <article v-for="version in liveCaseChallenge.versions" :key="version.label">
          <h3>{{ version.label }}</h3>
          <p>{{ version.timeboxMinutes }} minutes</p>
          <ul>
            <li v-for="expectation in version.expectations" :key="expectation">{{ expectation }}</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="two-column">
      <article class="panel">
        <h2>Requirements</h2>
        <ul>
          <li v-for="requirement in liveCaseChallenge.requirements" :key="requirement">{{ requirement }}</li>
        </ul>
      </article>
      <article class="panel">
        <h2>Evaluation rubric</h2>
        <ul>
          <li v-for="item in liveCaseChallenge.evaluationRubric" :key="item">{{ item }}</li>
        </ul>
      </article>
    </section>

    <section class="two-column">
      <article class="panel">
        <h2>Common traps</h2>
        <ul>
          <li v-for="trap in liveCaseChallenge.commonTraps" :key="trap">{{ trap }}</li>
        </ul>
      </article>
      <article class="panel">
        <h2>Model architecture</h2>
        <ul>
          <li v-for="item in liveCaseChallenge.modelArchitecture" :key="item">{{ item }}</li>
        </ul>
      </article>
    </section>

    <CodeBlock label="Model solution sketch" :code="liveCaseChallenge.modelSolution" />

    <section class="two-column">
      <article class="panel">
        <h2>Follow-up questions</h2>
        <ul>
          <li v-for="followUp in liveCaseChallenge.followUps" :key="followUp">{{ followUp }}</li>
        </ul>
      </article>
      <article class="panel">
        <h2>Test targets</h2>
        <ul>
          <li v-for="target in liveCaseChallenge.testTargets" :key="target">{{ target }}</li>
        </ul>
      </article>
    </section>
  </section>
</template>

<style scoped>
.page,
.panel {
  display: grid;
  gap: 1rem;
}

.page-header p,
.page-header h1,
.panel h2,
.panel h3,
.panel p {
  margin: 0;
}

.page-header p {
  color: var(--muted);
}

.page-header h1 {
  max-width: 68rem;
  font-size: clamp(1.7rem, 1.2rem + 1.6vw, 2.6rem);
  line-height: 1.1;
}

.panel {
  padding: 1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
}

.version-grid,
.two-column {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.two-column {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.version-grid article {
  padding: 1rem;
  background: #f8fafc;
  border: 1px solid var(--line);
  border-radius: 8px;
}

ul {
  margin: 0;
  padding-left: 1.1rem;
}

li + li {
  margin-top: 0.35rem;
}

@media (max-width: 900px) {
  .version-grid,
  .two-column {
    grid-template-columns: 1fr;
  }
}
</style>
