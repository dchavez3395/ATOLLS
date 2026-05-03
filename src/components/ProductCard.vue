<script setup lang="ts">
import type { Product } from "@/graphql/products";

defineProps<{
  product: Product;
  saved: boolean;
}>();

const emit = defineEmits<{ "toggle-save": [productId: string] }>();

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(value);
</script>

<template>
  <article class="product-card" :aria-labelledby="`product-${product.id}-name`">
    <div class="media">
      <img :src="product.imageUrl" :alt="product.name" width="320" height="240" loading="lazy" />
      <span v-if="product.badge">{{ product.badge }}</span>
    </div>
    <div class="body">
      <p class="category">{{ product.category }}</p>
      <h3 :id="`product-${product.id}-name`">{{ product.name }}</h3>
      <p class="price">
        <strong>{{ formatCurrency(product.price) }}</strong>
        <span v-if="product.wasPrice">{{ formatCurrency(product.wasPrice) }}</span>
      </p>
      <p class="rating">{{ product.rating }} stars · {{ product.reviewCount }} reviews</p>
      <button
        type="button"
        :aria-pressed="saved"
        :aria-label="saved ? `Remove ${product.name} from saved products` : `Save ${product.name}`"
        @click="emit('toggle-save', product.id)"
      >
        {{ saved ? "Saved" : "Save" }}
      </button>
    </div>
  </article>
</template>

<style scoped>
.product-card {
  display: grid;
  overflow: hidden;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 8px;
}

.media {
  position: relative;
  aspect-ratio: 4 / 3;
  background: #edf2f7;
}

img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.media span {
  position: absolute;
  top: 0.65rem;
  left: 0.65rem;
  padding: 0.25rem 0.5rem;
  color: #111827;
  background: #fef3c7;
  border: 1px solid #fde68a;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 800;
}

.body {
  display: grid;
  gap: 0.45rem;
  padding: 0.85rem;
}

.category,
.rating,
.price {
  margin: 0;
}

.category,
.rating {
  color: var(--muted);
  font-size: 0.84rem;
}

h3 {
  min-height: 2.5rem;
  margin: 0;
  font-size: 1rem;
  line-height: 1.25;
}

.price {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
}

.price strong {
  color: var(--ink);
}

.price span {
  color: var(--muted);
  text-decoration: line-through;
}

button {
  min-height: 2.5rem;
  color: #fff;
  background: var(--primary);
  border: 0;
  font-weight: 800;
}

button[aria-pressed="true"] {
  color: #10312f;
  background: #ccfbf1;
}
</style>
