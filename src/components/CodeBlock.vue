<script setup lang="ts">
defineProps<{
  code: string;
  label?: string;
}>();
</script>

<template>
  <figure class="code-block">
    <figcaption v-if="label">{{ label }}</figcaption>
    <pre><code>{{ code }}</code></pre>
  </figure>
</template>

<style scoped>
.code-block {
  margin: 0;
  overflow: hidden;
  background: #101820;
  border: 1px solid #243241;
  border-radius: 8px;
}

figcaption {
  padding: 0.65rem 0.85rem;
  color: #d6e4f0;
  background: #172534;
  border-bottom: 1px solid #243241;
  font-weight: 700;
}

pre {
  max-height: 28rem;
  margin: 0;
  overflow: auto;
  padding: 1rem;
}

code {
  color: #e5eef8;
  font-size: 0.85rem;
  line-height: 1.6;
  white-space: pre;
}
</style>
