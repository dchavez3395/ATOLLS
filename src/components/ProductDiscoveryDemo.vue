<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import ProductCard from "@/components/ProductCard.vue";
import { productCategories, type ProductCategory, type ProductQueryVariables } from "@/graphql/products";
import { useProductsQuery } from "@/graphql/useProductsQuery";
import { useProgressStore } from "@/stores/progress";

const progress = useProgressStore();
const variables = reactive<ProductQueryVariables>({
  search: "",
  category: "all",
  sort: "popularity",
  page: 1,
  pageSize: 8,
  simulateError: false,
  delayMs: 120,
});

watch(
  () => [variables.search, variables.category, variables.sort],
  () => {
    variables.page = 1;
  },
);

const query = useProductsQuery(variables);
const products = computed(() => query.data.value.items);
const hasProducts = computed(() => products.value.length > 0);

function setCategory(value: string) {
  variables.category = value === "all" ? "all" : (value as ProductCategory);
}

function resetFilters() {
  variables.search = "";
  variables.category = "all";
  variables.sort = "popularity";
  variables.page = 1;
  variables.simulateError = false;
}
</script>

<template>
  <section class="discovery" aria-labelledby="discovery-heading">
    <div class="toolbar">
      <div>
        <h2 id="discovery-heading">Product Discovery Demo</h2>
        <p>Mocked GraphQL query state with realistic shopping filters.</p>
      </div>
      <button type="button" class="ghost" @click="variables.simulateError = !variables.simulateError">
        {{ variables.simulateError ? "Clear error" : "Simulate error" }}
      </button>
    </div>

    <form class="controls" aria-label="Product discovery filters" @submit.prevent>
      <label>
        <span>Search</span>
        <input v-model="variables.search" type="search" placeholder="Try hoodie or charger" />
      </label>
      <label>
        <span>Category</span>
        <select :value="variables.category" @change="setCategory(($event.target as HTMLSelectElement).value)">
          <option value="all">All categories</option>
          <option v-for="category in productCategories" :key="category" :value="category">{{ category }}</option>
        </select>
      </label>
      <label>
        <span>Sort</span>
        <select v-model="variables.sort">
          <option value="popularity">Popularity</option>
          <option value="price">Price</option>
        </select>
      </label>
      <button type="button" class="ghost" @click="resetFilters">Reset</button>
    </form>

    <p v-if="query.loading.value" class="status">Updating products...</p>
    <div v-if="query.error.value" class="state" role="alert">
      <h3>Products could not be loaded</h3>
      <p>{{ query.error.value.message }}</p>
      <button type="button" @click="variables.simulateError = false">Try again</button>
    </div>
    <div v-else-if="!hasProducts && !query.loading.value" class="state">
      <h3>No products match these filters</h3>
      <p>Reset filters or broaden the search term.</p>
      <button type="button" @click="resetFilters">Reset filters</button>
    </div>
    <div v-else class="grid" aria-live="polite">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
        :saved="progress.isSavedProduct(product.id)"
        @toggle-save="progress.toggleSavedProduct"
      />
    </div>

    <div class="pager" aria-label="Product pagination">
      <button type="button" :disabled="query.data.value.page === 1" @click="variables.page -= 1">Previous</button>
      <span>Page {{ query.data.value.page }} of {{ query.data.value.totalPages }} · {{ query.data.value.total }} products</span>
      <button type="button" :disabled="!query.data.value.pageInfo.hasNextPage" @click="variables.page += 1">Next</button>
    </div>
  </section>
</template>

<style scoped>
.discovery {
  display: grid;
  gap: 1rem;
}

.toolbar,
.controls,
.pager {
  display: flex;
  gap: 1rem;
  align-items: end;
  justify-content: space-between;
}

.toolbar h2,
.toolbar p {
  margin: 0;
}

.toolbar p {
  color: var(--muted);
}

.controls {
  align-items: end;
  padding: 1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
}

label {
  display: grid;
  flex: 1 1 12rem;
  gap: 0.35rem;
  color: var(--muted);
  font-size: 0.9rem;
}

input,
select {
  width: 100%;
  min-height: 2.55rem;
  padding: 0.6rem 0.7rem;
  border: 1px solid var(--line);
}

button {
  min-height: 2.55rem;
  padding: 0.55rem 0.85rem;
  color: #fff;
  background: var(--primary);
  border: 0;
  font-weight: 800;
}

button:disabled {
  cursor: not-allowed;
  color: #94a3b8;
  background: #e2e8f0;
}

.ghost {
  color: var(--ink);
  background: #fff;
  border: 1px solid var(--line);
}

.status {
  margin: 0;
  color: var(--muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}

.state {
  display: grid;
  gap: 0.6rem;
  padding: 1rem;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 8px;
}

.state h3,
.state p {
  margin: 0;
}

.pager {
  align-items: center;
  color: var(--muted);
}

@media (max-width: 760px) {
  .toolbar,
  .controls,
  .pager {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
