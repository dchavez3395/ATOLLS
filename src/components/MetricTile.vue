<script setup lang="ts">
defineProps<{
  label: string;
  value: string | number;
  detail?: string;
  tone?: "default" | "success" | "warning" | "danger";
}>();
</script>

<template>
  <article class="metric" :data-tone="tone ?? 'default'">
    <span>{{ label }}</span>
    <strong>{{ value }}</strong>
    <small v-if="detail">{{ detail }}</small>
  </article>
</template>

<style scoped>
.metric {
  display: grid;
  gap: 0.35rem;
  min-height: 7rem;
  padding: 1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  box-shadow: var(--shadow);
}

.metric span,
.metric small {
  color: var(--muted);
}

.metric strong {
  color: var(--ink);
  font-size: 2rem;
  line-height: 1;
}

.metric[data-tone="success"] {
  border-color: color-mix(in srgb, var(--success) 35%, var(--line));
}

.metric[data-tone="warning"] {
  border-color: color-mix(in srgb, var(--accent) 35%, var(--line));
}

.metric[data-tone="danger"] {
  border-color: color-mix(in srgb, var(--danger) 35%, var(--line));
}
</style>
