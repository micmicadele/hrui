<script setup>
import { ref, reactive, watch, onMounted } from "vue";
import { useQuasar } from "quasar";
import { useEvaluationMonitoringStore } from "src/stores/Tasks/EmployeeEvaluation/evaluation-monitoring-store";
import { columns } from "./constants/columns";
import ChipStatus from "./components/ChipStatus.vue";
import { useAsyncAction } from "src/composables/useAsyncAction";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";

const $q = useQuasar();

const evaluationMonitoringStore = useEvaluationMonitoringStore();
const { notifyError, notifySuccess } = useAsyncAction();
const { openBlobUrl } = usePrintBlob();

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

const getDetails = async () => {
  loading.value = true;
  const response = await evaluationMonitoringStore.getEvaluation(details.year);
  rows_from_api.secondary_values = response;
  applyTabFilters();
  loading.value = false;
};

const applyTabFilters = () => {
  let filtered = [...rows_from_api.secondary_values];

  if (tabState.main !== "all") {
    filtered = filtered.filter((row) => {
      const status = String(row.status).trim();
      return (
        (tabState.main === "pending" && status === "0") ||
        (tabState.main === "done" && status === "1") ||
        (tabState.main === "cancelled" &&
          String(row.erem).trim() === "Inactive" &&
          String(row.ApprLevel).trim() !== "3") ||
        (tabState.main === "unrated" &&
          status === "1" &&
          row.ProfAttrib === "0")
      );
    });

    if (
      (tabState.main === "pending" ||
        tabState.main === "done" ||
        tabState.main === "cancelled") &&
      tabState.secondary
    ) {
      filtered = filtered.filter((row) => {
        const type = row.Type ? row.Type.toLowerCase().trim() : "";
        const selected = tabState.secondary.toLowerCase().trim();
        return type === selected;
      });
    }
  }

  rows_from_api.main_values = filtered;
};

watch(
  () => [tabState.main, tabState.secondary],
  () => {
    applyTabFilters();
  }
);

watch(
  () => details.year,
  async () => {
    await getDetails();
  }
);

watch(() => filter.value, applyTabFilters);

onMounted(getDetails);

const deleteEvaluation = async (id) => {
  loading.value = true;
  try {
    const response = await evaluationMonitoringStore.deleteEvaluation(id);
    notifySuccess(response.data.message);

    await getDetails();
  } catch (error) {
    notifyError(error, "An Error Occurred");
  }
  loading.value = false;
};

const getEvaluationId = (row) => row?.id || row?.HeadID || row?.headid;

const printEvaluation = async (row) => {
  const evaluation_id = getEvaluationId(row);

  if (!evaluation_id) {
    $q.notify({
      type: "negative",
      message: `Please choose valid evaluation ID!`,
    });
    return;
  }

  loading.value = true;
  try {
    const response = await evaluationMonitoringStore.printEvaluation(
      evaluation_id
    );
    openBlobUrl(response, `individual_printing_result_${evaluation_id}`);
  } catch (error) {
    notifyError(error, "Printing has failed!");
  }
  loading.value = false;
};

const getPositionId = (row) =>
  row?.position_id || row?.PosID || row?.positionId || row?.pos_id;

const printJobDescription = async (row) => {
  const position_id = getPositionId(row);

  if (!position_id) {
    $q.notify({
      type: "negative",
      message: `No job description found for this employee.`,
    });
    return;
  }

  loading.value = true;
  try {
    const response = await evaluationMonitoringStore.printJobDescription(
      position_id
    );
    openBlobUrl(response, `job_description_${position_id}`);
  } catch (error) {
    notifyError(error, "Error printing job description.");
  }
  loading.value = false;
};

const confirm_action = (id, type) => {
  if (id == "") {
    $q.notify({
      type: "negative",
      message: `Please choose valid evaluation ID!`,
    });
    return;
  }

  $q.dialog({
    title: "Confirm",
    message: `Would you like to ${type} this evaluation?`,
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      switch (type) {
        case "print":
          break;
        case "delete":
          deleteEvaluation(id);
          break;
      }
    })
    .onCancel(() => {
      //
    });
  //return
};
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

        <div class="q-pa-sm" style="max-width: 900px">
          <!-- Main Tabs -->
          <q-tabs
            v-model="tabState.main"
            dense
            align="center"
            class="text-primary justify-center"
            indicator-color="primary"
            narrow-indicator
          >
            <q-tab name="all" label="All" />
            <q-tab name="pending" label="Pending" />
            <q-tab name="done" label="Done" />
            <q-tab name="cancel" label="Cancelled" />
            <q-tab name="unrated" label="Unrated" />
          </q-tabs>

          <!-- Secondary Tabs -->
          <div
            class="flex flex-center"
            style="min-height: 40px; margin-top: 8px; transition: opacity 0.3s"
          >
            <q-tabs
              v-model="tabState.secondary"
              dense
              align="center"
              class="text-primary"
              indicator-color="primary"
              narrow-indicator
              :style="{
                opacity: ['pending', 'done', 'cancel'].includes(tabState.main)
                  ? 1
                  : 0,
                pointerEvents: ['pending', 'done', 'cancel'].includes(
                  tabState.main
                )
                  ? 'auto'
                  : 'none',
                position: 'absolute',
              }"
            >
              <template v-if="['pending', 'done'].includes(tabState.main)">
                <q-tab name="3rd Month" label="3rd Month" />
                <q-tab name="5th Month" label="5th Month" />
                <q-tab name="Promotion" label="Promotion" />
                <q-tab name="Semi Annual" label="Semi Annual" />
                <q-tab name="Annual" label="Annual" />
                <q-tab name="Contractual" label="Contractual" />
              </template>

              <template v-else-if="tabState.main === 'cancel'">
                <q-tab name="3rd Month" label="3rd Month" />
                <q-tab name="5th Month" label="5th Month" />
                <q-tab name="Promotion" label="Promotion" />
                <q-tab name="Semi Annual" label="Semi Annual" />
              </template>
            </q-tabs>
          </div>
        </div>

        <q-space />

        <!-- Filter controls -->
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
          label="Year"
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

      <!-- Status chip slot -->
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Evaluation
            </q-tooltip>
            <q-menu auto-close>
              <q-list dense style="min-width: 180px">
                <q-item clickable @click="printEvaluation(props.row)">
                  <q-item-section>Evaluation Form</q-item-section>
                </q-item>
                <q-item
                  clickable
                  @click="printJobDescription(props.row)"
                >
                  <q-item-section>Job Description</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
          <q-btn
            :disable="props.row.status != 0"
            dense
            round
            flat
            icon="visibility"
            align="center"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              View Evaluation
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="props.row.status != 0"
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirm_action(props.row.HeadID, 'delete')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete Evaluation
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
