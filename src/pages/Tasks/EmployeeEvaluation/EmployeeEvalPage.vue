<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useEvaluationMonitoringStore } from "src/stores/Tasks/EmployeeEvaluation/evaluation-monitoring-store";

const evaluationMonitoringStore = useEvaluationMonitoringStore();

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const tab = ref("");

const details = reactive({
  year: new Date().getFullYear(),
  dump_val: [],
  row_id: "",
});

const getDetails = async () => {
  const response = await evaluationMonitoringStore.getEvaluation(details.year);
  rows.value = response;
  loading.value = false;
  return;
};

watch(
  () => details.year,
  async (newVal, oldVal) => {
    if (newVal != "") {
      await getDetails();
    }
  }
);

onMounted(async () => {
  await getDetails();
});
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
        </q-tabs>
        <q-space />
        <q-select
          outlined
          dense
          class="col-xs-12 col-md-2 q-pa-sm"
          :options="[
            { label: +details.year - 2, value: +details.year - 2 },
            { label: +details.year - 1, value: +details.year - 1 },
            { label: +details.year, value: +details.year },
            { label: +details.year + 1, value: +details.year + 1 },
            { label: +details.year + 2, value: +details.year + 2 },
          ]"
          label="Year"
          v-model="details.year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          outlined
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
