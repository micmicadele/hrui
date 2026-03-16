<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useNonReportingStore } from "src/stores/Employee/NonReporting/non-reporting-store";
import { onMounted, reactive } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const $q = useQuasar();
const userID = SessionStorage.getItem("auth-store");
const params = reactive({
  loading: false,
});

const data = reactive({
  rows: [],
});

const { fetchDashboard } = useNonReportingStore();

const fetchData = async () => {
  try {
    const response = await fetchDashboard({ UserID: userID });
    data.rows = response;
  } catch (error) {
    $q.notify({ type: "negative", message: "No data found" });
  }

  params.loading = false;
  return;
};

onMounted(async () => {
  await fetchData();
});
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <LoadingComponent :isSubmitting="params.loading" />
  </PageWrapper>
</template>
