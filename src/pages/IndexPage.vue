<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import { SessionStorage } from "quasar";
import { computed } from "vue";
import HRAnalytics from "./Dashboard/HRAnalytics.vue";
import EEAnalytics from "./Dashboard/EEAnalytics.vue";

const isHr = computed(() => SessionStorage.getItem("is_hr") == 1);
const dashboardComponent = computed(() =>
  isHr.value ? HRAnalytics : EEAnalytics,
);
</script>

<template>
  <PageWrapper>
    <component :is="dashboardComponent" />
  </PageWrapper>
</template>
