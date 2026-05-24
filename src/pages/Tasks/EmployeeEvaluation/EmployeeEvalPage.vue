<script setup>
import { ref, reactive, watch, onMounted } from "vue";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { useEvaluationMonitoringStore } from "src/stores/Tasks/EmployeeEvaluation/evaluation-monitoring-store";
import { columns } from "./constants/columns";
import ChipStatus from "./components/ChipStatus.vue";
import { useAsyncAction } from "src/composables/useAsyncAction";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import EvaluationHistoryDrawer from "./components/EvaluationHistoryDrawer.vue";

const $q = useQuasar();
const router = useRouter();

const evaluationMonitoringStore = useEvaluationMonitoringStore();
const { notifyError, notifySuccess } = useAsyncAction();
const { openBlobUrl } = usePrintBlob();

const loading = ref(true);
const filter = ref("");
const historyDrawerOpen = ref(false);
const historyEmployee = ref(null);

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

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const syncDueEvaluationPosts = async () => {
  await evaluationMonitoringStore.postDueEvaluations({
    year: details.year,
    today: getTodayDateString(),
  });
};

const getRowPostDate = (row) =>
  row?.PostDate || row?.postdate || row?.post_date || row?.posted_at || "";

const normalizeDateString = (value) => {
  if (!value) {
    return "";
  }

  return String(value).slice(0, 10).replace(/\//g, "-");
};

const isDuePostDate = (row) => {
  const postDate = normalizeDateString(getRowPostDate(row));

  return Boolean(postDate) && postDate <= getTodayDateString();
};

const getFinalStatus = (row) => Number(row?.Final ?? row?.final ?? 0);

const canDeleteEvaluation = (row) => getFinalStatus(row) === 0;

const getPostedStatus = (row) => Number(row?.Posted ?? row?.posted ?? 0);

const isCancelledEvaluation = (row) =>
  String(row.erem).trim() === "Inactive" &&
  String(row.ApprLevel).trim() !== "3";

const getProfessionalScore = (row) =>
  Number(row?.ProfAttrib ?? row?.prof_attrib ?? row?.professional_score ?? 0);

const isUnratedEvaluation = (row) =>
  getFinalStatus(row) === 1 &&
  !isCancelledEvaluation(row) &&
  getProfessionalScore(row) === 0;

const normalizeDuePostStatus = (rows = []) =>
  rows.map((row) => {
    const finalStatus = getFinalStatus(row);
    const posted = getPostedStatus(row);
    const isDueUnposted = finalStatus === 0 && posted === 0 && isDuePostDate(row);

    return {
      ...row,
      status: finalStatus,
      Status: finalStatus,
      ...(isDueUnposted ? { Posted: 1, posted: 1 } : {}),
    };
  });

const getDetails = async () => {
  loading.value = true;

  try {
    try {
      await syncDueEvaluationPosts();
    } catch (error) {
      notifyError(error, "Unable to update scheduled evaluation posts.");
    }

    const response = await evaluationMonitoringStore.getEvaluation(details.year);
    rows_from_api.secondary_values = normalizeDuePostStatus(response);
    applyTabFilters();
  } catch (error) {
    notifyError(error, "Unable to load evaluations.");
  } finally {
    loading.value = false;
  }
};

const applyTabFilters = () => {
  let filtered = [...rows_from_api.secondary_values];

  if (tabState.main !== "all") {
    filtered = filtered.filter((row) => {
      const finalStatus = getFinalStatus(row);

      return (
        (tabState.main === "pending" &&
          finalStatus === 0 &&
          !isCancelledEvaluation(row)) ||
        (tabState.main === "done" &&
          finalStatus === 1 &&
          !isCancelledEvaluation(row) &&
          !isUnratedEvaluation(row)) ||
        (tabState.main === "cancel" && isCancelledEvaluation(row)) ||
        (tabState.main === "unrated" && isUnratedEvaluation(row))
      );
    });

    if (
      (tabState.main === "pending" ||
        tabState.main === "done" ||
        tabState.main === "cancel") &&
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

const getHistoryRowKey = (row) =>
  getEvaluationId(row) || row?.EmpID || row?.EmployeeEmpID || row?.no;

const printEvaluation = async (row) => {
  const evaluation_id = getEvaluationId(row);

  if (!evaluation_id) {
    notifyError(null, "Please choose valid evaluation ID!");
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

const getEmployeeName = (row) =>
  row?.Wname || row?.wname || row?.employee_name || row?.EmployeeName || "";

const getEmployeeBranch = (row) =>
  row?.Branch ||
  row?.branch ||
  row?.BrLoc ||
  row?.branch_name ||
  row?.Division ||
  row?.division ||
  "";

const getEmployeeDepartment = (row) =>
  row?.Department || row?.department || row?.Division || row?.division || "";

const printJobDescription = async (row) => {
  const position_id = getPositionId(row);

  if (!position_id) {
    notifyError(null, `No job description found for this employee.`);
    return;
  }

  loading.value = true;
  try {
    const response = await evaluationMonitoringStore.printJobDescription({
      position_id,
      name: getEmployeeName(row),
      branch: getEmployeeBranch(row),
      department: getEmployeeDepartment(row),
    });
    openBlobUrl(response, `job_description_${position_id}`);
  } catch (error) {
    notifyError(error, "Error printing job description.");
  }
  loading.value = false;
};

const confirm_action = (id, type) => {
  if (id == "") {
    notifyError(null, `Please choose valid evaluation ID!`);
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

const openHistory = (row) => {
  const currentKey = getHistoryRowKey(historyEmployee.value);
  const nextKey = getHistoryRowKey(row);

  historyEmployee.value = row;
  historyDrawerOpen.value =
    currentKey === nextKey ? !historyDrawerOpen.value : true;
};

const isHistoryRowOpen = (row) =>
  historyDrawerOpen.value &&
  getHistoryRowKey(historyEmployee.value) === getHistoryRowKey(row);

const viewEvaluation = (row) => {
  const evaluationId = getEvaluationId(row);

  if (!evaluationId) {
    notifyError(null, "Please choose valid evaluation ID!");
    return;
  }

  router.push({
    name: "hr-route-evaluation-monitoring-form",
    params: { id: evaluationId },
  });
};
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <div class="history-workspace">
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
          <div class="row q-gutter-sm q-pa-sm">
            <q-btn
              color="primary"
              push
              no-caps
              icon="add"
              label="New"
              :to="{ name: 'hr-route-evaluation-monitoring-recopy' }"
            />
          </div>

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
              style="
                min-height: 40px;
                margin-top: 8px;
                transition: opacity 0.3s;
              "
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

        <template v-slot:body="props">
          <q-tr :props="props">
            <q-td v-for="col in props.cols" :key="col.name" :props="props">
              <template v-if="col.name === 'status'">
                <ChipStatus :status="getFinalStatus(props.row)" />
              </template>

              <template v-else-if="col.name === 'action'">
                <q-btn dense round flat icon="print" align="center">
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Print Evaluation
                  </q-tooltip>
                  <q-menu auto-close>
                    <q-list dense style="min-width: 180px">
                      <q-item clickable @click="printEvaluation(props.row)">
                        <q-item-section>Evaluation Form</q-item-section>
                      </q-item>
                      <q-item clickable @click="printJobDescription(props.row)">
                        <q-item-section>Job Description</q-item-section>
                      </q-item>
                    </q-list>
                  </q-menu>
                </q-btn>
                <q-btn
                  dense
                  round
                  flat
                  icon="visibility"
                  align="center"
                  @click="viewEvaluation(props.row)"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    View Evaluation
                  </q-tooltip>
                </q-btn>
                <q-btn
                  :disable="!canDeleteEvaluation(props.row)"
                  dense
                  round
                  flat
                  icon="delete"
                  align="center"
                  @click="confirm_action(props.row.HeadID, 'delete')"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Delete Evaluation
                  </q-tooltip>
                </q-btn>
                <q-btn
                  dense
                  round
                  flat
                  :color="isHistoryRowOpen(props.row) ? 'primary' : undefined"
                  icon="history"
                  align="center"
                  @click="openHistory(props.row)"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    History
                  </q-tooltip>
                </q-btn>
              </template>

              <template v-else>
                {{ col.value }}
              </template>
            </q-td>
          </q-tr>

          <q-tr
            v-show="isHistoryRowOpen(props.row)"
            class="history-expanded-row"
          >
            <q-td :colspan="props.cols.length">
              <EvaluationHistoryDrawer
                v-model="historyDrawerOpen"
                :employee="props.row"
              />
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </div>
  </PageWrapper>
</template>

<style scoped>
.history-workspace {
  min-width: 0;
}

.history-expanded-row :deep(td) {
  background: #f8fafc;
  padding: 10px 12px;
}
</style>
