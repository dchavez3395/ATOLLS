import { computed, ref, unref, watch, type Ref } from "vue";
import { fetchProducts, productCategories, queryProducts, type ProductQueryResult, type ProductQueryVariables } from "./products";

const initialResult = queryProducts({ pageSize: 8 });

export function useProductsQuery(variables: ProductQueryVariables | Ref<ProductQueryVariables>) {
  const data = ref<ProductQueryResult>(initialResult);
  const loading = ref(false);
  const error = ref<Error | null>(null);
  const called = ref(false);
  let requestId = 0;

  const currentVariables = computed(() => ({ ...unref(variables) }));

  async function execute(nextVariables = currentVariables.value) {
    const activeRequest = ++requestId;
    called.value = true;
    loading.value = true;
    error.value = null;
    try {
      const result = await fetchProducts(nextVariables);
      if (activeRequest === requestId) data.value = result;
    } catch (cause) {
      if (activeRequest === requestId) error.value = cause instanceof Error ? cause : new Error("Unknown product query error");
    } finally {
      if (activeRequest === requestId) loading.value = false;
    }
  }

  watch(currentVariables, (nextVariables) => execute(nextVariables), { immediate: true, deep: true });

  return {
    data,
    loading,
    error,
    called,
    categories: productCategories,
    refetch: execute,
  };
}
