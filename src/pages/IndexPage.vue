<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage } from "quasar";
import HRAnalytics from "./Dashboard/HRAnalytics.vue";
import EEAnalytics from "./Dashboard/EEAnalytics.vue";

const is_hr = SessionStorage.getItem("is_hr");
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <template v-if="is_hr == 1">
      <HRAnalytics />
    </template>
    <template v-else>
      <EEAnalytics />
    </template>
  </PageWrapper>
</template>
