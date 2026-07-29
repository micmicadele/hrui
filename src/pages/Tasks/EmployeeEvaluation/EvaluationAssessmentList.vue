<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import EvaluationFormPage from "./EvaluationFormPage.vue";
import PendingEvaluationsPage from "./PendingEvaluationsPage.vue";

const route = useRoute();

const shouldOpenForm = computed(() => route.query.view === "form");

const activeComponent = computed(() => {
  if (shouldOpenForm.value) {
    return EvaluationFormPage;
  }

  return PendingEvaluationsPage;
});
</script>

<template>
  <component :is="activeComponent" />
</template>
