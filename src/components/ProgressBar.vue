<script setup lang="ts">
const props = defineProps<{
  value: number;
  max: number;
  label: string;
}>();

const percent = () => (props.max === 0 ? 0 : Math.min(100, Math.round((props.value / props.max) * 100)));
</script>

<template>
  <div class="progress">
    <div class="progress-label">
      <span>{{ label }}</span>
      <strong>{{ percent() }}%</strong>
    </div>
    <div class="track" role="progressbar" :aria-label="label" :aria-valuenow="value" aria-valuemin="0" :aria-valuemax="max">
      <span :style="{ width: `${percent()}%` }" />
    </div>
  </div>
</template>

<style scoped>
.progress {
  display: grid;
  gap: 0.4rem;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  color: var(--muted);
  font-size: 0.9rem;
}

.progress-label strong {
  color: var(--ink);
}

.track {
  height: 0.65rem;
  overflow: hidden;
  background: #e5e7eb;
  border-radius: 999px;
}

.track span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--accent));
  border-radius: inherit;
}
</style>
