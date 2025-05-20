<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch, computed } from "vue";
import { columns } from "./constants/columns";
import ChipStatus from "./components/ChipStatus.vue";
import { useEvaluationMonitoringStore } from "src/stores/Tasks/EmployeeEvaluation/evaluation-monitoring-store";

const $q = useQuasar();
const evaluationMonitoringStore = useEvaluationMonitoringStore();

const loading = ref(true);
const filter = ref("");

const details = reactive({
  year: new Date().getFullYear(),
});

const tabState = reactive({
  main: "all",
  secondary: "",
});

const rows_from_api = reactive({
  main_values: [],
  secondary_values: [],
});

watch(
  () => tabState.secondary,
  (newVal, oldVal) => {
    rows_from_api.main_values = rows_from_api.secondary_values;

    if (newVal !== "" || tabState.main !== "all") {
      rows_from_api.main_values = rows_from_api.main_values.filter(
        (row) => row.Type == newVal
      );

      console.log(newVal);
    }
  }
);

const getDetails = async () => {
  loading.value = true;

  const response = await evaluationMonitoringStore.getEvaluation(details.year);
  rows_from_api.main_values = rows_from_api.secondary_values = response;

  loading.value = false;
};

onMounted(getDetails);

watch(
  () => details.year,
  async (newVal, oldVal) => {
    await getDetails();
  }
);
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows_from_api.main_values"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-space />
        <div class="q-pa-sm">
          <!-- Main -->
          <q-tabs
            v-model="tabState.main"
            dense
            align="left"
            class="text-primary"
            indicator-color="primary"
            narrow-indicator
          >
            <q-tab name="all" label="All" />
            <q-tab name="pending" label="Pending" />
            <q-tab name="done" label="Done" />
            <q-tab name="cancel" label="Cancelled" />
            <q-tab name="unrated" label="Unrated" />
          </q-tabs>

          <!-- Pending -->
          <q-tabs
            v-if="tabState.main === 'pending'"
            v-model="tabState.secondary"
            dense
            class="q-mt-sm"
          >
            <q-tab name="3rd Month" label="3rd Month" />
            <q-tab name="5th Month" label="5th Month" />
            <q-tab name="Promotion" label="Promotion" />
            <q-tab name="Semi Annual" label="Semi Annual" />
            <q-tab name="Annual" label="Annual" />
            <q-tab name="Contractual" label="Contractual" />
          </q-tabs>

          <!-- Done -->
          <q-tabs
            v-if="tabState.main === 'done'"
            v-model="tabState.nested.done"
            dense
            class="q-mt-sm"
          >
            <q-tab name="3rd" label="3rd Month" />
            <q-tab name="5th" label="5th Month" />
            <q-tab name="promo" label="Promotion" />
            <q-tab name="semi" label="Semi Annual" />
            <q-tab name="annual" label="Annual" />
            <q-tab name="contractual" label="Contractual" />
          </q-tabs>

          <!-- Cancelled -->
          <q-tabs
            v-if="tabState.main === 'cancel'"
            v-model="tabState.nested.cancel"
            dense
            class="q-mt-sm"
          >
            <q-tab name="3rd" label="3rd Month" />
            <q-tab name="5th" label="5th Month" />
            <q-tab name="promo" label="Promotion" />
            <q-tab name="semi" label="Semi Annual" />
            <q-tab name="annual" label="Annual" />
            <q-tab name="contractual" label="Contractual" />
          </q-tabs>
        </div>

        <q-space />

        <q-select
          outlined
          dense
          class="col-xs-12 col-md-2 q-pa-sm"
          :options="[
            details.year - 2,
            details.year - 1,
            details.year,
            details.year + 1,
            details.year + 2,
          ]"
          :label="'Year'"
          v-model="details.year"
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
