<script setup>
import { ref, reactive, watch, onMounted } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { useEvaluationMonitoringStore } from "src/stores/Tasks/EmployeeEvaluation/evaluation-monitoring-store";
import { columns } from "./constants/columns";
import ChipStatus from "./components/ChipStatus.vue";
import { useAsyncAction } from "src/composables/useAsyncAction";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import EvaluationHistoryDrawer from "./components/EvaluationHistoryDrawer.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import { api } from "src/boot/axios";

const $q = useQuasar();
const router = useRouter();

const evaluationMonitoringStore = useEvaluationMonitoringStore();
const utilityStore = useUtilityStore();
const { notifyError, notifySuccess } = useAsyncAction();
const { openBlobUrl } = usePrintBlob();

const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const hasHrAccess = Number(is_hr) === 1;
const loading = ref(true);
const posting = ref(false);
const filter = ref("");
const historyDrawerOpen = ref(false);
const historyEmployee = ref(null);
const postDialogOpen = ref(false);
const postDatePopup = ref(null);
const extractDialogOpen = ref(false);
const extractMenuOpen = ref(false);
const extracting = ref(false);
const branchOptions = ref([]);
const branchOptionsDump = ref([]);
const extractPeriodFromPopup = ref(null);
const extractPeriodToPopup = ref(null);

const details = reactive({
  year: new Date().getFullYear(),
});

const postForm = reactive({
  HeadID: null,
  postdate: "",
});

const extractForm = reactive({
  branch: null,
  evaluationType: null,
  periodFrom: "",
  periodTo: "",
});

const tabState = reactive({
  main: "all",
  secondary: "",
});

const rows_from_api = reactive({
  main_values: [],
  secondary_values: [],
});
let detailsRequestId = 0;
let detailsAbortController = null;

const evaluationTypes = [
  "3rd Month",
  "5th Month",
  "Promotion",
  "Semi Annual",
  "Annual",
  "Contractual",
];

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const formatPeriodCover = (value) => {
  if (!value) {
    return "";
  }

  const [year, month] = String(value).split("-");
  const monthIndex = Number(month) - 1;

  if (!year || monthIndex < 0 || monthIndex > 11) {
    return value;
  }

  return `${monthNames[monthIndex]} ${year}`;
};

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const syncDueEvaluationPosts = async (year = details.year) => {
  await evaluationMonitoringStore.postDueEvaluations({
    year,
    today: getTodayDateString(),
  });
};

const getRowPostDate = (row) =>
  row?.PostDate || row?.postdate || row?.post_date || row?.posted_at || "";

const normalizeDateString = (value) => {
  if (!value) {
    return "";
  }

  return String(value).trim().slice(0, 10).replace(/\//g, "-");
};

const isDuePostDate = (row) => {
  const postDate = normalizeDateString(getRowPostDate(row));

  return Boolean(postDate) && postDate <= getTodayDateString();
};

const getFinalStatus = (row) => Number(row?.Final ?? row?.final ?? 0);

const canDeleteEvaluation = (row) => hasHrAccess && getFinalStatus(row) === 0;

const getPostedStatus = (row) => Number(row?.Posted ?? row?.posted ?? 0);

const canPostEvaluation = (row) =>
  hasHrAccess &&
  !normalizeDateString(getRowPostDate(row)) &&
  getPostedStatus(row) === 0;

const canViewEvaluation = () => hasHrAccess;

const getEmployeeId = (row) =>
  row?.EmpID ??
  row?.EmpId ??
  row?.empID ??
  row?.empid ??
  row?.EmployeeEmpID ??
  row?.EmployeeEmpId ??
  row?.employeeEmpID ??
  row?.employee_id ??
  row?.EmployeeID ??
  row?.employeeID ??
  row?.employeeId ??
  0;

const getEvaluationId = (row) => row?.HeadID || row?.headid || row?.id;

const isEmployeeEvaluationRow = (row) => {
  if (hasHrAccess) {
    return true;
  }

  const currentEmployeeId = Number(emp_id || 0);

  return Number(getEmployeeId(row) || 0) === currentEmployeeId;
};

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
    const isDueUnposted =
      finalStatus === 0 && posted === 0 && isDuePostDate(row);

    return {
      ...row,
      status: finalStatus,
      Status: finalStatus,
      ...(isDueUnposted ? { Posted: 1, posted: 1 } : {}),
    };
  });

const removeDuplicateEvaluations = (rows = []) => {
  const seen = new Set();

  return rows.filter((row) => {
    const rowKey =
      getEvaluationId(row) ||
      [
        getEmployeeId(row),
        row?.Type,
        row?.EvaluationPeriod,
        row?.PeriodCoverFrom,
        row?.PeriodCoverTo,
      ]
        .filter(Boolean)
        .join("|");

    if (!rowKey) {
      return true;
    }

    if (seen.has(rowKey)) {
      return false;
    }

    seen.add(rowKey);
    return true;
  });
};

const getDetails = async () => {
  const requestId = ++detailsRequestId;
  const selectedYear = details.year;

  detailsAbortController?.abort();
  detailsAbortController = new AbortController();
  loading.value = true;

  try {
    if (is_hr == 1) {
      syncDueEvaluationPosts(selectedYear).catch((error) => {
        notifyError(error, "Unable to update scheduled evaluation posts.");
      });
    }

    const response = await evaluationMonitoringStore.getEvaluation(
      selectedYear,
      {
        emp_id,
        is_hr,
      },
      {
        signal: detailsAbortController.signal,
      },
    );

    if (requestId !== detailsRequestId) {
      return;
    }

    rows_from_api.secondary_values = removeDuplicateEvaluations(
      normalizeDuePostStatus(response).filter(isEmployeeEvaluationRow),
    );
    applyTabFilters();
  } catch (error) {
    if (error?.code === "ERR_CANCELED" || error?.name === "CanceledError") {
      return;
    }

    notifyError(error, "Unable to load evaluations.");
  } finally {
    if (requestId === detailsRequestId) {
      detailsAbortController = null;
      loading.value = false;
    }
  }
};

const getBranches = async () => {
  try {
    const branches = await utilityStore.getAllBranches("all");
    branchOptions.value = branches;
    branchOptionsDump.value = branches;
  } catch (error) {
    notifyError(error, "Unable to load branches.");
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
  },
);

watch(
  () => details.year,
  async () => {
    await getDetails();
  },
);

watch(() => filter.value, applyTabFilters);

onMounted(async () => {
  await Promise.all([getDetails(), getBranches()]);
});

const deleteEvaluation = async (id) => {
  if (!hasHrAccess) {
    notifyError(null, "Deleting evaluations is for HR access only.");
    return;
  }

  loading.value = true;
  try {
    const response = await evaluationMonitoringStore.deleteEvaluation(
      id,
      emp_id,
    );
    notifySuccess(response.data.message);

    await getDetails();
  } catch (error) {
    notifyError(error, "An Error Occurred");
  }
  loading.value = false;
};

const closePopup = (popup) => {
  popup?.hide?.();
};

const closePeriodPopupAfterMonthSelect = (value, reason, popup) => {
  if (reason === "month" && /^\d{4}-\d{2}$/.test(String(value ?? ""))) {
    closePopup(popup);
  }
};

const getForwardTo = (row) =>
  row?.forwardto ?? row?.Forwardto ?? row?.forward_to ?? row?.ForwardTo ?? 0;

const getHistoryRowKey = (row) =>
  getEvaluationId(row) || getEmployeeId(row) || row?.no;

const printEvaluation = async (row) => {
  const evaluation_id = getEvaluationId(row);

  if (!evaluation_id) {
    notifyError(null, "Please choose valid evaluation ID!");
    return;
  }

  loading.value = true;
  try {
    const response = await evaluationMonitoringStore.printEvaluation(
      evaluation_id,
      { UserID: emp_id },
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

const getEmployeeCompany = (row) =>
  row?.Company ||
  row?.company ||
  row?.PayingCompany ||
  row?.paying_company ||
  row?.assigned_company ||
  "";

const printJobDescription = async (row) => {
  const position_id = getPositionId(row);
  const evaluation_id = getEvaluationId(row);
  const employee_id = getEmployeeId(row);

  if (!position_id) {
    notifyError(null, `No job description found for this employee.`);
    return;
  }

  if (!employee_id) {
    notifyError(null, "Please choose a valid employee.");
    return;
  }

  loading.value = true;
  try {
    const response = await evaluationMonitoringStore.printJobDescription({
      position_id,
      evaluation_id,
      head_id: evaluation_id,
      HeadID: evaluation_id,
      name: getEmployeeName(row),
      branch: getEmployeeBranch(row),
      department: getEmployeeDepartment(row),
      company: getEmployeeCompany(row),
      empid: employee_id,
      UserID: emp_id,
    });
    openBlobUrl(response, `job_description_${position_id}`);
  } catch (error) {
    notifyError(error, "Error printing job description.");
  }
  loading.value = false;
};

const confirm_action = (id, type) => {
  if (type === "delete" && !hasHrAccess) {
    notifyError(null, "Deleting evaluations is for HR access only.");
    return;
  }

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

const openPostEvaluationDialog = (row) => {
  if (!hasHrAccess) {
    notifyError(null, "Posting evaluations is for HR access only.");
    return;
  }

  if (!canPostEvaluation(row)) {
    return;
  }

  const evaluationId = getEvaluationId(row);

  if (!evaluationId) {
    notifyError(null, "Please choose valid evaluation ID!");
    return;
  }

  postForm.HeadID = evaluationId;
  postForm.postdate = "";
  postDialogOpen.value = true;
};

const savePostEvaluation = async () => {
  if (!hasHrAccess) {
    notifyError(null, "Posting evaluations is for HR access only.");
    return;
  }

  if (!postForm.HeadID) {
    notifyError(null, "Please choose valid evaluation ID!");
    return;
  }

  if (!postForm.postdate) {
    notifyError(null, "Please select a Post Date.");
    return;
  }

  posting.value = true;

  try {
    const response = await evaluationMonitoringStore.postEvaluation({
      HeadID: postForm.HeadID,
      postdate: postForm.postdate,
      UserID: emp_id,
    });

    notifySuccess(response.data?.message || "Evaluation posted successfully.");
    postDialogOpen.value = false;
    await getDetails();
  } catch (error) {
    notifyError(error, "Unable to post evaluation.");
  } finally {
    posting.value = false;
  }
};

const resetExtractForm = () => {
  extractForm.branch = null;
  extractForm.evaluationType = null;
  extractForm.periodFrom = "";
  extractForm.periodTo = "";
};

const openExtractDialog = () => {
  if (is_hr != 1) {
    notifyError(null, "Extraction is for HR access only.");
    return;
  }

  resetExtractForm();
  extractMenuOpen.value = false;
  extractDialogOpen.value = true;
};

const filterBranches = (value, update) => {
  update(() => {
    const needle = String(value || "").toLowerCase();

    branchOptions.value = branchOptionsDump.value.filter((branch) =>
      String(branch.brloc || "")
        .toLowerCase()
        .includes(needle),
    );
  });
};

const buildReportPayload = () => {
  if (is_hr != 1) {
    notifyError(null, "Extraction is for HR access only.");
    return null;
  }

  if (!extractForm.periodFrom || !extractForm.periodTo) {
    notifyError(null, "Period From and Period To are required.");
    return null;
  }

  const payload = {
    period_from: extractForm.periodFrom,
    period_to: extractForm.periodTo,
    StartPeriod: extractForm.periodFrom,
    EndPeriod: extractForm.periodTo,
    UserID: emp_id,
  };

  if (extractForm.branch) {
    payload.branch = extractForm.branch;
    payload.Branch = extractForm.branch;
    payload.Division = extractForm.branch;
  }

  if (extractForm.evaluationType) {
    payload.evaluation_type = extractForm.evaluationType;
    payload.Type = extractForm.evaluationType;
  }

  return payload;
};

const extractExcel = async () => {
  const payload = buildReportPayload();

  if (!payload) {
    return;
  }

  extracting.value = true;

  try {
    const response = evaluationMonitoringStore.extractExcel
      ? await evaluationMonitoringStore.extractExcel(payload)
      : await api.post(
          `api/tasks/evaluation-monitoring/extract-excel`,
          payload,
        );
    const rows =
      response.data?.data || response.data?.body || response.data || [];

    notifySuccess("Excel file has been downloaded successfully.");
    exportDataToCSV(
      rows,
      `EMPLOYEE_EVALUATION_${extractForm.periodFrom}_${extractForm.periodTo}`,
    );
    extractDialogOpen.value = false;
  } catch (error) {
    notifyError(error, "Unable to extract Excel.");
  } finally {
    extracting.value = false;
  }
};

const extractPdf = async () => {
  const payload = buildReportPayload();

  if (!payload) {
    return;
  }

  extracting.value = true;

  try {
    const response = evaluationMonitoringStore.extractPdf
      ? await evaluationMonitoringStore.extractPdf(payload)
      : window.URL.createObjectURL(
          (
            await api.post(
              `api/tasks/evaluation-monitoring/extract-pdf`,
              payload,
              { responseType: "blob" },
            )
          ).data,
        );

    openBlobUrl(
      response,
      `EMPLOYEE_EVALUATION_${extractForm.periodFrom}_${extractForm.periodTo}`,
    );
    extractDialogOpen.value = false;
  } catch (error) {
    notifyError(error, "Unable to generate PDF.");
  } finally {
    extracting.value = false;
  }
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
  if (!canViewEvaluation(row)) {
    notifyError(null, "Viewing evaluations is for HR access only.");
    return;
  }

  const evaluationId = getEvaluationId(row);

  if (!evaluationId) {
    notifyError(null, "Please choose valid evaluation ID!");
    return;
  }

  router.push({
    name: "hr-route-evaluation-monitoring-form-view",
    params: {
      id: evaluationId,
    },
    query: {
      view: "form",
    },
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
        row-key="HeadID"
        :filter="filter"
        :loading="loading"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records Available."
      >
        <template v-slot:top>
          <div class="row q-gutter-sm q-pa-sm">
            <q-btn-group v-if="is_hr == 1" push>
              <q-btn
                color="primary"
                push
                no-caps
                icon="add"
                label="New"
                :to="{ name: 'hr-route-evaluation-monitoring-recopy' }"
              />
              <q-btn
                color="primary"
                push
                dense
                icon="arrow_drop_down"
                aria-label="New actions"
                @click.stop="extractMenuOpen = true"
              >
              </q-btn>
              <q-menu
                v-model="extractMenuOpen"
                no-parent-event
                auto-close
                anchor="bottom left"
                self="top left"
                :offset="[0, 6]"
              >
                <q-list dense style="min-width: 220px">
                  <q-item clickable @click="openExtractDialog">
                    <q-item-section avatar>
                      <q-avatar
                        icon="upload_file"
                        color="primary"
                        text-color="white"
                      />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label>Export & Print</q-item-label>
                      <q-item-label caption>Summary of Results</q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn-group>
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
                    tabState.main,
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
                      <q-item
                        v-close-popup
                        clickable
                        @click="printEvaluation(props.row)"
                      >
                        <q-item-section>
                          <div class="print-menu-label">
                            <q-icon name="assignment" color="primary" />
                            <span>Evaluation Form</span>
                          </div>
                        </q-item-section>
                      </q-item>
                      <q-item
                        v-close-popup
                        clickable
                        @click="printJobDescription(props.row)"
                      >
                        <q-item-section>
                          <div class="print-menu-label">
                            <q-icon name="description" color="primary" />
                            <span>Job Description</span>
                          </div>
                        </q-item-section>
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
                  :disable="!canViewEvaluation(props.row)"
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
                  dense
                  round
                  flat
                  icon="publish"
                  align="center"
                  :disable="!canPostEvaluation(props.row)"
                  @click="openPostEvaluationDialog(props.row)"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Post Evaluation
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

    <q-dialog v-model="postDialogOpen" persistent>
      <q-card style="min-width: 360px">
        <q-card-section>
          <div class="text-h6">Post Evaluation</div>
          <div class="text-caption text-grey-7">
            Select the Post Date for this evaluation.
          </div>
        </q-card-section>

        <q-card-section>
          <q-input
            v-model="postForm.postdate"
            outlined
            dense
            readonly
            label="Post Date"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  ref="postDatePopup"
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date
                    v-model="postForm.postdate"
                    mask="YYYY-MM-DD"
                    @update:model-value="closePopup(postDatePopup)"
                  >
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" no-caps />
          <q-btn
            color="primary"
            icon="publish"
            label="Post"
            no-caps
            :loading="posting"
            @click="savePostEvaluation"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="extractDialogOpen" persistent>
      <q-card style="min-width: 380px; max-width: 94vw">
        <q-card-section>
          <div class="text-h6">Generate Report</div>
        </q-card-section>

        <q-card-section class="q-gutter-md">
          <q-select
            v-model="extractForm.branch"
            outlined
            dense
            clearable
            use-input
            hide-selected
            fill-input
            input-debounce="0"
            :options="branchOptions"
            option-label="brloc"
            option-value="brloc"
            emit-value
            map-options
            label="Select Branch"
            @filter="filterBranches"
          />

          <q-select
            v-model="extractForm.evaluationType"
            outlined
            dense
            clearable
            :options="evaluationTypes"
            label="Evaluation Type"
          />

          <q-input
            :model-value="formatPeriodCover(extractForm.periodFrom)"
            outlined
            dense
            hide-bottom-space
            readonly
            label="Period From"
            :rules="[(val) => !!val || 'Period From is required']"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  ref="extractPeriodFromPopup"
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date
                    v-model="extractForm.periodFrom"
                    mask="YYYY-MM"
                    default-view="Months"
                    years-in-month-view
                    emit-immediately
                    minimal
                    @update:model-value="
                      (value, reason) =>
                        closePeriodPopupAfterMonthSelect(
                          value,
                          reason,
                          extractPeriodFromPopup,
                        )
                    "
                  >
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <q-input
            :model-value="formatPeriodCover(extractForm.periodTo)"
            outlined
            dense
            hide-bottom-space
            readonly
            label="Period To"
            :rules="[(val) => !!val || 'Period To is required']"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  ref="extractPeriodToPopup"
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date
                    v-model="extractForm.periodTo"
                    mask="YYYY-MM"
                    default-view="Months"
                    years-in-month-view
                    emit-immediately
                    minimal
                    @update:model-value="
                      (value, reason) =>
                        closePeriodPopupAfterMonthSelect(
                          value,
                          reason,
                          extractPeriodToPopup,
                        )
                    "
                  >
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" no-caps />
          <q-btn-dropdown
            color="primary"
            icon="download"
            label="Generate"
            no-caps
            :loading="extracting"
            menu-anchor="top right"
            menu-self="top left"
            :menu-offset="[6, 0]"
          >
            <q-list dense style="min-width: 150px">
              <q-item v-close-popup clickable @click="extractExcel">
                <q-item-section avatar>
                  <q-icon name="table_view" color="primary" />
                </q-item-section>
                <q-item-section>Excel</q-item-section>
              </q-item>
              <q-item v-close-popup clickable @click="extractPdf">
                <q-item-section avatar>
                  <q-icon name="picture_as_pdf" color="negative" />
                </q-item-section>
                <q-item-section>PDF</q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </q-card-actions>
      </q-card>
    </q-dialog>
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

.print-menu-label {
  align-items: center;
  display: inline-flex;
  gap: 8px;
}
</style>
