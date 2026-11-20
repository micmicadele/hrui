<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import ChartTreeNode from "./components/ChartTreeNode.vue";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";
import { buildHierarchy } from "./hierarchy.mjs";
import { loadCurrentChart } from "./currentChart.mjs";
import { chartSnapshot } from "./chartSnapshot.mjs";
import { printChart } from "./printChart";

const $q = useQuasar();
const store = useChartStore();
const rows = ref([]);
const loading = ref(false);
const loadError = ref(false);
const actionId = ref(null);
const search = ref("");
const printData = ref(null);
const printContent = ref(null);
const printTree = computed(() => buildHierarchy(printData.value?.cols || []));
const columns = [
  {
    name: "org_name",
    field: "org_name",
    label: "Organization Name",
    align: "left",
    sortable: true,
  },
  {
    name: "division",
    field: "division",
    label: "Branch",
    align: "left",
    sortable: true,
  },
  {
    name: "Department",
    field: "Department",
    format: (value) => value || "All departments",
    label: "Department",
    align: "left",
    sortable: true,
  },
  {
    name: "actions",
    label: "Actions",
    align: "center",
    style: "width: 140px; white-space: nowrap",
    headerStyle: "width: 140px",
  },
];
function errorMessage(error, fallback) {
  $q.notify({
    type: "negative",
    message: error?.response?.data?.message || error?.message || fallback,
  });
}
async function loadCharts() {
  loading.value = true;
  loadError.value = false;
  try {
    rows.value = await store.getAllOrgs();
  } catch (error) {
    loadError.value = true;
    errorMessage(error, "Unable to load charts.");
  } finally {
    loading.value = false;
  }
}
async function printSavedChart(row) {
  if (actionId.value !== null) return;
  actionId.value = row.head_uid;
  try {
    const { chart, savedChart } = await loadCurrentChart(store, row.head_uid);
    if (chartSnapshot(chart) !== chartSnapshot(savedChart)) {
      $q.notify({
        type: "warning",
        message:
          "This chart has automatic updates. Open Edit and click Save changes to save them.",
        timeout: 8000,
      });
    }
    if (!chart.cols.length)
      throw new Error("This chart has no employees to print.");
    printData.value = chart;
    await nextTick();
    await printChart(printContent.value, {
      title: chart.org_name,
      subtitle: `${chart.division} / ${chart.Department || "All departments"}`,
    });
  } catch (error) {
    errorMessage(error, "Unable to print chart.");
  } finally {
    actionId.value = null;
    printData.value = null;
  }
}
function confirmDelete(row) {
  $q.dialog({
    title: "Delete organizational chart?",
    message: `Delete ${row.org_name || "this chart"}?`,
    cancel: true,
    ok: { label: "Delete", color: "negative" },
  }).onOk(async () => {
    if (actionId.value !== null) return;
    actionId.value = row.head_uid;
    try {
      const response = await store.deleteOrgChart({
        head_uid: row.head_uid,
        UserID: SessionStorage.getItem("auth-store"),
      });
      if (response.data?.success === false)
        throw new Error(response.data.message || "Unable to delete chart.");
      rows.value = rows.value.filter((item) => item.head_uid !== row.head_uid);
      $q.notify({
        type: "positive",
        message: response.data?.message || "Chart deleted.",
      });
    } catch (error) {
      errorMessage(error, "Unable to delete chart.");
    } finally {
      actionId.value = null;
    }
  });
}
onMounted(loadCharts);
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <q-banner v-if="loadError" rounded class="bg-red-1 q-mb-md">
      Unable to load saved charts.
      <template #action
        ><q-btn flat label="Retry" @click="loadCharts"
      /></template>
    </q-banner>
    <q-table
      :rows="rows"
      :columns="columns"
      row-key="head_uid"
      :filter="search"
      :loading="loading"
      :rows-per-page-options="[10, 20, 50]"
      no-data-label="No saved organizational charts."
    >
      <template #top>
        <q-btn
          color="primary"
          icon="add"
          label="New chart"
          no-caps
          :to="{ name: 'hr-route-organizational-chart-v2-add' }"
        />
        <q-space />
        <q-input
          v-model="search"
          dense
          outlined
          debounce="250"
          placeholder="Search charts"
          aria-label="Search charts"
          ><template #append><q-icon name="search" /></template
        ></q-input>
      </template>
      <template #body-cell-actions="props">
        <q-td :props="props" class="q-gutter-xs">
          <q-btn
            flat
            dense
            color="primary"
            icon="edit"
            aria-label="Edit"
            round
            :disable="actionId !== null"
            :to="{
              name: 'hr-route-organizational-chart-v2-edit',
              params: { id: props.row.head_uid },
            }"
          >
            <q-tooltip>Edit</q-tooltip>
          </q-btn>
          <q-btn
            flat
            dense
            color="primary"
            icon="print"
            aria-label="Print"
            round
            :disable="actionId !== null"
            @click="printSavedChart(props.row)"
          >
            <q-tooltip>Print</q-tooltip>
          </q-btn>
          <q-btn
            flat
            dense
            color="negative"
            icon="delete"
            aria-label="Delete"
            round
            :disable="actionId !== null"
            @click="confirmDelete(props.row)"
          >
            <q-tooltip>Delete</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <q-inner-loading :showing="actionId !== null" />
    <div v-if="printData" class="print-staging" aria-hidden="true">
      <div ref="printContent">
        <ul class="chart-tree-roots">
          <ChartTreeNode
            v-for="node in printTree.roots"
            :key="node.empid"
            :node="node"
            disabled
          />
        </ul>
      </div>
    </div>
  </PageWrapper>
</template>

<style scoped>
.print-staging {
  position: fixed;
  left: -10000px;
  top: 0;
  width: 1046px;
  pointer-events: none;
}
.chart-tree-roots {
  display: flex;
  width: max-content;
  justify-content: center;
  padding: 0;
  margin: 0;
}
.chart-tree-roots > :deep(.tree-node)::before,
.chart-tree-roots > :deep(.tree-node)::after {
  display: none;
}
</style>
