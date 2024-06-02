<script setup>
import { SessionStorage } from "quasar";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";

const empid = SessionStorage.getItem("hr_emp_id");
</script>
<template>
  <PageWrapper>
    <PageTitle />
  </PageWrapper>
</template>
