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
const evaluatorNameByEmployeeId = ref(new Map());
const evaluatorOptions = ref([]);
const evaluatorOptionsDump = ref([]);
const finalEvaluatorOptions = ref([]);
const finalEvaluatorOptionsDump = ref([]);
const reassignDialogOpen = ref(false);
const loadingReassignDetails = ref(false);
const savingReassign = ref(false);
const deleteRequestDialogOpen = ref(false);
const submittingDeleteRequest = ref(false);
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

const reassignForm = reactive({
  HeadID: null,
  employeeName: "",
  evaluationType: "",
  evaluationPeriod: "",
  currentEvaluator: "",
  currentForwardTo: 0,
  originalFirstEvaluator: 0,
  originalSecondEvaluator: 0,
  originalFinalEvaluator: 0,
  firstEvaluator: null,
  secondEvaluator: null,
  finalEvaluator: null,
  firstEvaluatorLocked: false,
  secondEvaluatorLocked: false,
  finalEvaluatorLocked: false,
  reason: "",
});

const deleteRequestForm = reactive({
  HeadID: null,
  employeeName: "",
  employeeId: null,
  evaluationType: "",
  evaluationPeriod: "",
  requestedBy: emp_id,
  dateRequested: "",
  reason: "",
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

const getPendingStatus = (row) => {
  const pending =
    row?.pending ??
    row?.Pending ??
    row?.is_pending ??
    row?.IsPending ??
    row?.PendingStatus;

  return pending === null || pending === undefined || pending === ""
    ? 1
    : Number(pending);
};

const getEmployeeNameFromRecord = (employee) =>
  employee?.Wname || employee?.wname || employee?.employee_name || "";

const toArray = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (Array.isArray(value?.data)) {
    return value.data;
  }

  if (Array.isArray(value?.rows)) {
    return value.rows;
  }

  return [];
};

const buildEmployeeOptions = (employees = []) =>
  employees
    .map((employee) => {
      const value = Number(getEmployeeId(employee) || 0);
      const label = getEmployeeNameFromRecord(employee);

      return value && label
        ? {
            label,
            value,
            employee,
          }
        : null;
    })
    .filter(Boolean)
    .sort((first, second) => first.label.localeCompare(second.label));

const getEvaluatorSlotValue = (evaluator) => {
  const value =
    evaluator?.slot ??
    evaluator?.Slot ??
    evaluator?.evaluator_slot ??
    evaluator?.EvaluatorSlot ??
    evaluator?.level ??
    evaluator?.Level ??
    evaluator?.apprlevel ??
    evaluator?.ApprLevel;

  return value === null || value === undefined || value === ""
    ? null
    : Number(value);
};

const getEvaluatorEmployeeId = (evaluator = {}) =>
  Number(
    evaluator.employee_id ??
      evaluator.employeeId ??
      evaluator.EmpID ??
      evaluator.empid ??
      evaluator.value ??
      0
  );

const hasEvaluationDate = (value) => {
  const dateValue = String(value ?? "").trim();

  return Boolean(dateValue) && dateValue !== "-";
};

const getEvaluatorSlot = (evaluators = [], slotIndex = 0) => {
  const rows = toArray(evaluators);
  const slotValues = rows.map(getEvaluatorSlotValue).filter(Number.isFinite);
  const hasZeroBasedSlots = slotValues.some((slot) => slot === 0);
  const hasExplicitSlots = slotValues.length > 0;
  const usesOneBasedSlots =
    !hasZeroBasedSlots && slotValues.some((slot) => slot >= 3);
  const namedSlotMatches = {
    0: ["first", "1st"],
    1: ["second", "2nd"],
    2: ["third", "final", "3rd"],
  };
  const matchesNamedSlot = (row) => {
    const label = String(
      row?.label || row?.Label || row?.name || row?.Name || row?.evaluator || ""
    ).toLowerCase();

    return (namedSlotMatches[slotIndex] || []).some((name) =>
      label.includes(name)
    );
  };

  return (
    rows.find(
      (row) =>
        getEvaluatorSlotValue(row) ===
        (usesOneBasedSlots ? slotIndex + 1 : slotIndex)
    ) ||
    rows.find(matchesNamedSlot) ||
    (!hasExplicitSlots ? rows[slotIndex] : null) ||
    {}
  );
};

const getEvaluatorSlotId = (evaluators = [], slotIndex = 0) => {
  return getEvaluatorEmployeeId(getEvaluatorSlot(evaluators, slotIndex));
};

const getEvaluatorName = (row) => {
  if (getFinalStatus(row) === 1) {
    return "";
  }

  const forwardTo = getForwardTo(row);

  if (!forwardTo) {
    return "";
  }

  return evaluatorNameByEmployeeId.value.get(String(forwardTo)) || "";
};

const withEvaluatorName = (row) => {
  const evaluatorName = getEvaluatorName(row);

  return {
    ...row,
    EvaluatorName: evaluatorName,
    evaluator_name: evaluatorName,
  };
};

const updateEvaluatorNames = () => {
  rows_from_api.secondary_values =
    rows_from_api.secondary_values.map(withEvaluatorName);
  applyTabFilters();
};

const canDeleteEvaluation = (row) =>
  hasHrAccess &&
  Boolean(getEvaluationId(row)) &&
  getPendingStatus(row) === 1 &&
  !isCancelledEvaluation(row);

const getPostedStatus = (row) => Number(row?.Posted ?? row?.posted ?? 0);

const canPostEvaluation = (row) =>
  hasHrAccess &&
  !normalizeDateString(getRowPostDate(row)) && getPostedStatus(row) === 0;

const canViewEvaluation = () => hasHrAccess;

const canOpenManualEvaluation = (row) =>
  hasHrAccess && Boolean(getEvaluationId(row));

const canReassignEvaluators = (row) =>
  hasHrAccess &&
  Boolean(getEvaluationId(row)) &&
  getFinalStatus(row) === 0 &&
  !isCancelledEvaluation(row);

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
      }
    );

    if (requestId !== detailsRequestId) {
      return;
    }

    rows_from_api.secondary_values = removeDuplicateEvaluations(
      normalizeDuePostStatus(response).filter(isEmployeeEvaluationRow)
    ).map(withEvaluatorName);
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

const getEmployees = async () => {
  try {
    const [employeeResult, evaluatorResult, finalEvaluatorResult] =
      await Promise.allSettled([
        utilityStore.getAllEmployees(),
        api.get("/api/utility/libraries/evaluators"),
        api.get("/api/utility/libraries/final-evaluators"),
      ]);

    const employees =
      employeeResult.status === "fulfilled" ? toArray(employeeResult.value) : [];
    const evaluatorRows =
      evaluatorResult.status === "fulfilled"
        ? toArray(evaluatorResult.value.data)
        : employees;
    const finalEvaluatorRows =
      finalEvaluatorResult.status === "fulfilled"
        ? toArray(finalEvaluatorResult.value.data)
        : evaluatorRows;

    evaluatorNameByEmployeeId.value = new Map(
      [...employees, ...evaluatorRows, ...finalEvaluatorRows]
        .map((employee) => [
          String(getEmployeeId(employee) || ""),
          getEmployeeNameFromRecord(employee),
        ])
        .filter(([employeeId, employeeName]) => employeeId && employeeName)
    );
    evaluatorOptionsDump.value = buildEmployeeOptions(evaluatorRows);
    evaluatorOptions.value = [...evaluatorOptionsDump.value];
    finalEvaluatorOptionsDump.value = buildEmployeeOptions(finalEvaluatorRows);
    finalEvaluatorOptions.value = [...finalEvaluatorOptionsDump.value];

    updateEvaluatorNames();
  } catch (error) {
    notifyError(error, "Unable to load evaluator names.");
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

onMounted(async () => {
  await Promise.all([getDetails(), getBranches(), getEmployees()]);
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
      emp_id
    );
    notifySuccess(response.data.message);

    await getDetails();
  } catch (error) {
    notifyError(error, "An Error Occurred");
  }
  loading.value = false;
};

const formatDeleteRequestDate = (date = new Date()) => {
  const pad = (value) => String(value).padStart(2, "0");

  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-");
};

const resetDeleteRequestForm = () => {
  Object.assign(deleteRequestForm, {
    HeadID: null,
    employeeName: "",
    employeeId: null,
    evaluationType: "",
    evaluationPeriod: "",
    requestedBy: emp_id,
    dateRequested: "",
    reason: "",
  });
};

const openDeleteRequestDialog = (row) => {
  const evaluationId = getEvaluationId(row);

  if (!evaluationId) {
    notifyError(null, "Please choose valid evaluation ID!");
    return;
  }

  resetDeleteRequestForm();
  Object.assign(deleteRequestForm, {
    HeadID: evaluationId,
    employeeName: getEmployeeName(row),
    employeeId: getEmployeeId(row),
    evaluationType: row?.Type || row?.type || "",
    evaluationPeriod:
      row?.EvaluationPeriod ||
      [row?.StartPeriod || row?.start_period, row?.EndPeriod || row?.end_period]
        .filter(Boolean)
        .join(" - "),
    requestedBy: emp_id,
    dateRequested: formatDeleteRequestDate(),
  });
  deleteRequestDialogOpen.value = true;
};

const submitDeleteRequest = async () => {
  if (!deleteRequestForm.HeadID) {
    notifyError(null, "Please choose valid evaluation ID!");
    return;
  }

  if (!String(deleteRequestForm.reason || "").trim()) {
    notifyError(null, "Subject/Reason for Deletion is required.");
    return;
  }

  submittingDeleteRequest.value = true;

  try {
    const payload = {
      HeadID: deleteRequestForm.HeadID,
      EmpID: deleteRequestForm.employeeId,
      UserID: deleteRequestForm.requestedBy,
      date_requested: deleteRequestForm.dateRequested,
      reason: String(deleteRequestForm.reason || "").trim(),
    };
    const response = evaluationMonitoringStore.requestDeleteEvaluation
      ? await evaluationMonitoringStore.requestDeleteEvaluation(payload)
      : await api.post("api/tasks/evaluation-monitoring/delete-request", payload);

    notifySuccess(
      response?.data?.message || "Delete request submitted for approval."
    );
    deleteRequestDialogOpen.value = false;
    await getDetails();
  } catch (error) {
    notifyError(error, "Unable to submit delete request.");
  } finally {
    submittingDeleteRequest.value = false;
  }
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
      { UserID: emp_id }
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

const confirm_action = (row, type) => {
  if (type === "delete" && !hasHrAccess) {
    notifyError(null, "Deleting evaluations is for HR access only.");
    return;
  }

  const id = getEvaluationId(row);

  if (!id) {
    notifyError(null, `Please choose valid evaluation ID!`);
    return;
  }

  if (type === "delete" && getPendingStatus(row) !== 1) {
    notifyError(null, "Only pending evaluations can be deleted.");
    return;
  }

  if (type === "delete" && getFinalStatus(row) === 1) {
    openDeleteRequestDialog(row);
    return;
  }

  $q.dialog({
    title: "Confirm",
    message:
      type === "delete"
        ? "Are you sure you want to delete this evaluation? This action cannot be undone."
        : `Would you like to ${type} this evaluation?`,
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
        .includes(needle)
    );
  });
};

const filterEvaluatorOptions = (source, target) => (value, update) => {
  update(() => {
    const needle = String(value || "").toLowerCase();

    target.value = source.value.filter((option) =>
      String(option.label || "")
        .toLowerCase()
        .includes(needle)
    );
  });
};

const filterEvaluators = filterEvaluatorOptions(
  evaluatorOptionsDump,
  evaluatorOptions
);

const filterFinalEvaluators = filterEvaluatorOptions(
  finalEvaluatorOptionsDump,
  finalEvaluatorOptions
);

const resetReassignForm = () => {
  Object.assign(reassignForm, {
    HeadID: null,
    employeeName: "",
    evaluationType: "",
    evaluationPeriod: "",
    currentEvaluator: "",
    currentForwardTo: 0,
    originalFirstEvaluator: 0,
    originalSecondEvaluator: 0,
    originalFinalEvaluator: 0,
    firstEvaluator: null,
    secondEvaluator: null,
    finalEvaluator: null,
    firstEvaluatorLocked: false,
    secondEvaluatorLocked: false,
    finalEvaluatorLocked: false,
    reason: "",
  });
};

const firstAssignedEvaluatorId = (...evaluatorIds) =>
  evaluatorIds.map((evaluatorId) => Number(evaluatorId || 0)).find(Boolean) || 0;

const ensureEvaluatorOption = (optionsRef, dumpRef, evaluatorId) => {
  const value = Number(evaluatorId || 0);

  if (!value || optionsRef.value.some((option) => Number(option.value) === value)) {
    return;
  }

  const option = {
    label: evaluatorNameByEmployeeId.value.get(String(value)) || `Employee #${value}`,
    value,
  };

  optionsRef.value = [option, ...optionsRef.value];
  dumpRef.value = [option, ...dumpRef.value];
};

const openReassignEvaluatorsDialog = async (row) => {
  if (!canReassignEvaluators(row)) {
    notifyError(null, "Only pending evaluations can be reassigned.");
    return;
  }

  resetReassignForm();
  reassignDialogOpen.value = true;
  loadingReassignDetails.value = true;

  try {
    const evaluationId = getEvaluationId(row);
    const response = await evaluationMonitoringStore.getEvaluationForm(
      evaluationId,
      null,
      {
        params: {
          UserID: emp_id,
        },
      }
    );
    const payload = response.data || {};
    const evaluators = payload.evaluators || [];
    const firstEvaluatorSlot = getEvaluatorSlot(evaluators, 0);
    const secondEvaluatorSlot = getEvaluatorSlot(evaluators, 1);
    const finalEvaluatorSlot = getEvaluatorSlot(evaluators, 2);
    const firstEvaluator = getEvaluatorEmployeeId(firstEvaluatorSlot);
    const secondEvaluator = getEvaluatorEmployeeId(secondEvaluatorSlot);
    const finalEvaluator = getEvaluatorEmployeeId(finalEvaluatorSlot);
    const firstEvaluated = hasEvaluationDate(firstEvaluatorSlot.date);
    const secondEvaluated = hasEvaluationDate(secondEvaluatorSlot.date);
    const finalEvaluated = hasEvaluationDate(finalEvaluatorSlot.date);
    const currentForwardTo = Number(
      payload.head?.forward_to ??
        payload.head?.forwardto ??
        getForwardTo(row) ??
        0
    );

    [firstEvaluator, secondEvaluator].forEach((evaluatorId) =>
      ensureEvaluatorOption(evaluatorOptions, evaluatorOptionsDump, evaluatorId)
    );
    ensureEvaluatorOption(
      finalEvaluatorOptions,
      finalEvaluatorOptionsDump,
      finalEvaluator
    );

    Object.assign(reassignForm, {
      HeadID: evaluationId,
      employeeName: getEmployeeName(row),
      evaluationType: row?.Type || row?.type || payload.head?.evaluation_type || "",
      evaluationPeriod:
        row?.EvaluationPeriod ||
        [payload.head?.start_period, payload.head?.end_period]
          .filter(Boolean)
          .join(" - "),
      currentEvaluator:
        evaluatorNameByEmployeeId.value.get(String(currentForwardTo)) ||
        row?.EvaluatorName ||
        row?.evaluator_name ||
        "",
      currentForwardTo,
      originalFirstEvaluator: firstEvaluator,
      originalSecondEvaluator: secondEvaluator,
      originalFinalEvaluator: finalEvaluator,
      firstEvaluator: firstEvaluator || null,
      secondEvaluator: secondEvaluator || null,
      finalEvaluator: finalEvaluator || null,
      firstEvaluatorLocked: firstEvaluated || secondEvaluated || finalEvaluated,
      secondEvaluatorLocked: secondEvaluated || finalEvaluated,
      finalEvaluatorLocked: finalEvaluated,
    });
  } catch (error) {
    reassignDialogOpen.value = false;
    notifyError(error, "Unable to load evaluator details.");
  } finally {
    loadingReassignDetails.value = false;
  }
};

const saveReassignedEvaluators = async () => {
  if (!reassignForm.HeadID) {
    notifyError(null, "Please choose a valid evaluation.");
    return;
  }

  if (!reassignForm.secondEvaluator || !reassignForm.finalEvaluator) {
    notifyError(null, "Second and Final Evaluator are required.");
    return;
  }

  if (!String(reassignForm.reason || "").trim()) {
    notifyError(null, "Please enter a reason for changing evaluators.");
    return;
  }

  const assignedForwardTo = firstAssignedEvaluatorId(
    reassignForm.firstEvaluator,
    reassignForm.secondEvaluator,
    reassignForm.finalEvaluator
  );
  const originalForwardTo = Number(reassignForm.currentForwardTo || 0);
  let forwardto = originalForwardTo;

  if (
    originalForwardTo > 0 &&
    originalForwardTo === Number(reassignForm.originalFirstEvaluator || 0)
  ) {
    forwardto = Number(reassignForm.firstEvaluator || 0);
  } else if (
    originalForwardTo > 0 &&
    originalForwardTo === Number(reassignForm.originalSecondEvaluator || 0)
  ) {
    forwardto = Number(reassignForm.secondEvaluator || 0);
  } else if (
    originalForwardTo > 0 &&
    originalForwardTo === Number(reassignForm.originalFinalEvaluator || 0)
  ) {
    forwardto = Number(reassignForm.finalEvaluator || 0);
  }

  if (
    forwardto <= 0 ||
    ![
      Number(reassignForm.firstEvaluator || 0),
      Number(reassignForm.secondEvaluator || 0),
      Number(reassignForm.finalEvaluator || 0),
    ].includes(forwardto)
  ) {
    forwardto = assignedForwardTo;
  }

  savingReassign.value = true;

  try {
    const payload = {
      HeadID: reassignForm.HeadID,
      head_id: reassignForm.HeadID,
      first: Number(reassignForm.firstEvaluator || 0),
      second: Number(reassignForm.secondEvaluator || 0),
      third: Number(reassignForm.finalEvaluator || 0),
      final: Number(reassignForm.finalEvaluator || 0),
      first_evaluator: Number(reassignForm.firstEvaluator || 0),
      second_evaluator: Number(reassignForm.secondEvaluator || 0),
      final_evaluator: Number(reassignForm.finalEvaluator || 0),
      forwardto,
      forward_to: forwardto,
      old_forwardto: Number(reassignForm.currentForwardTo || 0),
      reason: String(reassignForm.reason || "").trim(),
      UserID: emp_id,
      audit: {
        action: "Reassign Evaluators",
        old_forwardto: Number(reassignForm.currentForwardTo || 0),
        new_forwardto: forwardto,
        first_evaluator: Number(reassignForm.firstEvaluator || 0),
        second_evaluator: Number(reassignForm.secondEvaluator || 0),
        final_evaluator: Number(reassignForm.finalEvaluator || 0),
        reason: String(reassignForm.reason || "").trim(),
        UserID: emp_id,
      },
    };

    if (evaluationMonitoringStore.reassignEvaluators) {
      await evaluationMonitoringStore.reassignEvaluators(payload);
    } else {
      await api.post(
        "api/tasks/evaluation-monitoring/reassign-evaluators",
        payload
      );
    }

    notifySuccess("Evaluators updated successfully.");
    reassignDialogOpen.value = false;
    await getDetails();
  } catch (error) {
    notifyError(error, "Unable to update evaluators.");
  } finally {
    savingReassign.value = false;
  }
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
          payload
        );
    const rows =
      response.data?.data || response.data?.body || response.data || [];

    notifySuccess("Excel file has been downloaded successfully.");
    exportDataToCSV(
      rows,
      `EMPLOYEE_EVALUATION_${extractForm.periodFrom}_${extractForm.periodTo}`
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
              { responseType: "blob" }
            )
          ).data
        );

    openBlobUrl(
      response,
      `EMPLOYEE_EVALUATION_${extractForm.periodFrom}_${extractForm.periodTo}`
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

const openManualEvaluation = (row) => {
  if (!canOpenManualEvaluation(row)) {
    notifyError(null, "Manual Evaluation is for HR access only.");
    return;
  }

  router.push({
    name: "hr-route-manual-evaluation-form",
    params: {
      id: getEvaluationId(row),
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
                  v-if="hasHrAccess"
                  dense
                  round
                  flat
                  icon="rate_review"
                  align="center"
                  :disable="!canOpenManualEvaluation(props.row)"
                  @click="openManualEvaluation(props.row)"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Manual Evaluation
                  </q-tooltip>
                </q-btn>
                <q-btn
                  v-if="hasHrAccess"
                  dense
                  round
                  flat
                  icon="manage_accounts"
                  align="center"
                  :disable="!canReassignEvaluators(props.row)"
                  @click="openReassignEvaluatorsDialog(props.row)"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Edit Evaluators
                  </q-tooltip>
                </q-btn>
                <q-btn
                  :disable="!canDeleteEvaluation(props.row)"
                  dense
                  round
                  flat
                  icon="delete"
                  align="center"
                  @click="confirm_action(props.row, 'delete')"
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

    <q-dialog v-model="reassignDialogOpen" persistent>
      <q-card style="width: 520px; max-width: 94vw">
        <q-card-section>
          <div class="text-h6">Edit Evaluators</div>
          <div class="text-caption text-grey-7">
            Update the assigned evaluators for this pending evaluation.
          </div>
        </q-card-section>

        <q-card-section v-if="loadingReassignDetails">
          <div class="row items-center q-gutter-sm text-grey-7">
            <q-spinner size="20px" />
            <span>Loading evaluator details...</span>
          </div>
        </q-card-section>

        <q-card-section v-else class="q-gutter-md">
          <div class="reassign-summary">
            <div>
              <span>Employee</span>
              <strong>{{ reassignForm.employeeName || "-" }}</strong>
            </div>
            <div>
              <span>Evaluation</span>
              <strong>{{ reassignForm.evaluationType || "-" }}</strong>
            </div>
            <div>
              <span>Period</span>
              <strong>{{ reassignForm.evaluationPeriod || "-" }}</strong>
            </div>
            <div>
              <span>Current Evaluator</span>
              <strong>{{ reassignForm.currentEvaluator || "Not Assigned" }}</strong>
            </div>
          </div>

          <q-select
            v-model="reassignForm.firstEvaluator"
            outlined
            dense
            clearable
            use-input
            hide-selected
            fill-input
            input-debounce="0"
            :options="evaluatorOptions"
            option-label="label"
            option-value="value"
            emit-value
            map-options
            label="First Evaluator"
            :disable="reassignForm.firstEvaluatorLocked"
            :hint="
              reassignForm.firstEvaluatorLocked
                ? 'This evaluator can no longer be changed because this or a later evaluation is already completed.'
                : ''
            "
            @filter="filterEvaluators"
          />

          <q-select
            v-model="reassignForm.secondEvaluator"
            outlined
            dense
            clearable
            use-input
            hide-selected
            fill-input
            input-debounce="0"
            :options="evaluatorOptions"
            option-label="label"
            option-value="value"
            emit-value
            map-options
            label="Second Evaluator"
            :disable="reassignForm.secondEvaluatorLocked"
            :hint="
              reassignForm.secondEvaluatorLocked
                ? 'This evaluator can no longer be changed because this or a later evaluation is already completed.'
                : ''
            "
            @filter="filterEvaluators"
          />

          <q-select
            v-model="reassignForm.finalEvaluator"
            outlined
            dense
            clearable
            use-input
            hide-selected
            fill-input
            input-debounce="0"
            :options="finalEvaluatorOptions"
            option-label="label"
            option-value="value"
            emit-value
            map-options
            label="Final Evaluator"
            :disable="reassignForm.finalEvaluatorLocked"
            :hint="
              reassignForm.finalEvaluatorLocked
                ? 'Final evaluation is already completed.'
                : ''
            "
            @filter="filterFinalEvaluators"
          />

          <q-input
            v-model="reassignForm.reason"
            outlined
            dense
            autogrow
            type="textarea"
            label="Reason"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            v-close-popup
            flat
            label="Cancel"
            no-caps
            :disable="savingReassign"
          />
          <q-btn
            color="primary"
            icon="save"
            label="Save"
            no-caps
            :disable="loadingReassignDetails"
            :loading="savingReassign"
            @click="saveReassignedEvaluators"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="deleteRequestDialogOpen" persistent>
      <q-card style="width: 520px; max-width: 94vw">
        <q-card-section>
          <div class="text-h6">Delete Request</div>
          <div class="text-caption text-grey-7">
            This evaluation has already been finalized. To delete it, you must
            submit a deletion request for approval.
          </div>
        </q-card-section>

        <q-card-section class="q-gutter-md">
          <div class="delete-request-summary">
            <div>
              <span>Employee Name</span>
              <strong>{{ deleteRequestForm.employeeName || "-" }}</strong>
            </div>
            <div>
              <span>Evaluation Type</span>
              <strong>{{ deleteRequestForm.evaluationType || "-" }}</strong>
            </div>
            <div>
              <span>Evaluation Period</span>
              <strong>{{ deleteRequestForm.evaluationPeriod || "-" }}</strong>
            </div>
            <div>
              <span>Request Date</span>
              <strong>{{ deleteRequestForm.dateRequested || "-" }}</strong>
            </div>
          </div>

          <q-input
            v-model="deleteRequestForm.reason"
            outlined
            dense
            autogrow
            type="textarea"
            label="Reason"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            v-close-popup
            flat
            label="Cancel"
            no-caps
            :disable="submittingDeleteRequest"
          />
          <q-btn
            color="primary"
            icon="send"
            label="Submit Request"
            no-caps
            :loading="submittingDeleteRequest"
            @click="submitDeleteRequest"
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
                          extractPeriodFromPopup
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
                          extractPeriodToPopup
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

.reassign-summary,
.delete-request-summary {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  display: grid;
  gap: 8px;
  padding: 10px 12px;
}

.reassign-summary div,
.delete-request-summary div {
  display: grid;
  gap: 2px;
}

.reassign-summary span,
.delete-request-summary span {
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
}

.reassign-summary strong,
.delete-request-summary strong {
  color: #111827;
  font-weight: 700;
}
</style>
