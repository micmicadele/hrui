<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { api } from "src/boot/axios";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const $q = useQuasar();
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const link = {
  dashboard_page: () =>
    router.push({ name: "hr-route-evaluation-monitoring-dashboard" }),
};

const activeTab = ref("employee");
const loadingOptions = ref(false);
const loadingBatchEmployees = ref(false);
const processing = ref(false);
const employees = ref([]);
const employeeOptions = ref([]);
const loadingJobDescription = ref(false);
const jobDescriptionHierarchy = ref([]);
const jobDescriptionError = ref("");
const newEvaluationBlocked = ref(false);
const newEvaluationBlockMessage = ref("");
const allBranchOptions = ref([]);
const branchOptions = ref([]);
const allDepartmentOptions = ref([]);
const departmentOptions = ref([]);
const allEvaluatorOptions = ref([]);
const evaluatorOptions = ref([]);
const allFinalEvaluatorOptions = ref([]);
const finalEvaluatorOptions = ref([]);
const batchEmployees = ref([]);
const selectedBatchEmployees = ref([]);
const newPeriodFromPopup = ref(null);
const newPeriodToPopup = ref(null);
const recopySourceFromPopup = ref(null);
const recopySourceToPopup = ref(null);
const recopyTargetFromPopup = ref(null);
const recopyTargetToPopup = ref(null);
const newEffectivityPopup = ref(null);
const newPostDatePopup = ref(null);
const recopyEffectivityPopup = ref(null);
const recopyPostDatePopup = ref(null);
let jobDescriptionRequestId = 0;

const perEmployee = reactive({
  employee: null,
  evaluationType: null,
  periodFrom: null,
  periodTo: null,
  effectivityDate: null,
  postDate: null,
  firstEvaluator: null,
  secondEvaluator: null,
  finalEvaluator: null,
});

const perBatch = reactive({
  branch: null,
  department: null,
  evaluationType: null,
  sourceFrom: null,
  sourceTo: null,
});

const common = reactive({
  evaluationType: null,
  periodFrom: null,
  periodTo: null,
  effectivityDate: null,
  postDate: null,
  firstEvaluator: null,
  secondEvaluator: null,
  finalEvaluator: null,
});

const progress = reactive({
  current: 0,
  total: 0,
  percent: 0,
  currentEmployee: "",
});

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

const defaultEvaluationAttributeGroups = [
  {
    code: 2,
    title: "Work Attribute",
    attributes: [
      "Ability to assume the position of co-department employee in their absence.",
      "Ability to maintain harmony & harness team effort in the department.",
      "Judgement: Ability to make a decision or form an opinion objectively.",
      "Ability to handle time management and to work under pressure.",
      "Resourcefulness and reliability as a worker.",
      "Efficiency in extending assistance to co-employees.",
      "Readiness and willingness to perform other duties as need arises or as required by superiors.",
      "Clarity in communicating ideas both in oral and written.",
      "Punctuality and regularity in reporting for work.",
    ],
  },
  {
    code: 3,
    title: "Professional Attribute",
    attributes: [
      "Trustworthy: Can keep confidential information/matters to self.",
      "Integrity: Honest, morally upright.",
      "Cooperation: Ability to work harmoniously with others towards the achievement of goals.",
      "Willingly and easily fits into the group.",
      "Exemplifies desirable values and attitude. Patient and tolerant of others' shortcomings.",
      "Dignified and refined in her manner of dressing as well as bearing.",
      "Shows respect to Superiors and authority.",
      "Renders extra service to the company beyond that of normal duties.",
      "Display good customer relations.",
      "Efficiency in getting different views, opinions, concerns from others. Encourages free and open communication (suggestions, comments, criticisms).",
    ],
  },
];

const batchColumns = [
  {
    name: "name",
    label: "Name",
    align: "left",
    field: (row) => getEmployeeName(row),
    sortable: true,
  },
  {
    name: "position",
    label: "Position",
    align: "left",
    field: (row) => getEmployeePosition(row),
    sortable: true,
  },
];

const toArray = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  return payload?.data || payload?.rows || payload?.items || [];
};

const getJobDescriptionOrder = (row) =>
  Number(row?.order ?? row?.Order ?? row?.orderno ?? row?.OrderNo ?? 0);

const getJobDescriptionHead = (row) =>
  Number(row?.head ?? row?.Head ?? row?.parent_id ?? row?.parentId ?? 0);

const getJobDescriptionType = (row) =>
  Number(row?.type ?? row?.Type ?? row?.row_type ?? 0);

const getJobDescriptionText = (row) =>
  row?.desc ||
  row?.Desc ||
  row?.description ||
  row?.Description ||
  row?.attribute ||
  row?.Attribute ||
  "";

const hasJobDescriptionHierarchyFields = (row) =>
  row?.type !== undefined ||
  row?.Type !== undefined ||
  row?.head !== undefined ||
  row?.Head !== undefined;

const sortJobDescriptionRows = (rows) =>
  [...rows].sort(
    (first, second) =>
      getJobDescriptionOrder(first) - getJobDescriptionOrder(second) ||
      Number(first?.id || first?.ID || 0) - Number(second?.id || second?.ID || 0)
  );

const buildJobDescriptionHierarchy = (rows) => {
  const parents = sortJobDescriptionRows(
    rows.filter(
      (row) => getJobDescriptionType(row) === 1 || getJobDescriptionHead(row) === 0
    )
  );
  const children = rows.filter(
    (row) => getJobDescriptionType(row) === 2 && getJobDescriptionHead(row) !== 0
  );

  return parents.map((parent) => ({
    ...parent,
    children: sortJobDescriptionRows(
      children.filter(
        (child) => getJobDescriptionHead(child) === Number(parent.id || parent.ID)
      )
    ),
  }));
};

const normalizeJobDescriptionPayload = (payload) => {
  const rows = Array.isArray(payload)
    ? payload
    : payload?.data || payload?.hierarchy || payload?.rows || [];

  if (!Array.isArray(rows)) {
    return [];
  }

  if (rows.length && !rows.some(hasJobDescriptionHierarchyFields)) {
    return [
      {
        id: "job-responsibilities",
        head: 0,
        type: 1,
        order: 1,
        desc: "Job Responsibilities",
        children: rows.map((row, index) => ({
          ...row,
          id: row?.id || row?.ID || `job-responsibility-${index + 1}`,
          head: "job-responsibilities",
          type: 2,
          order: row?.order || row?.Order || index + 1,
          desc: getJobDescriptionText(row),
        })),
      },
    ];
  }

  const hasNestedRows = rows.some((row) => Array.isArray(row?.children));

  if (hasNestedRows) {
    return sortJobDescriptionRows(rows).map((parent) => ({
      ...parent,
      children: sortJobDescriptionRows(parent.children || []),
    }));
  }

  return buildJobDescriptionHierarchy(rows);
};

const sortedJobDescriptionHierarchy = computed(() =>
  sortJobDescriptionRows(jobDescriptionHierarchy.value).map((parent) => ({
    ...parent,
    children: sortJobDescriptionRows(parent.children || []),
  }))
);

const getEmployeeId = (employee) =>
  employee?.EmpID ||
  employee?.EmpId ||
  employee?.empID ||
  employee?.empid ||
  employee?.EmployeeEmpID ||
  employee?.EmployeeEmpId ||
  employee?.employeeEmpID ||
  employee?.employee_id ||
  employee?.EmployeeID ||
  employee?.employeeID ||
  employee?.employeeId ||
  employee?.id;

const getEmployeeName = (employee) =>
  employee?.Wname ||
  employee?.wname ||
  employee?.name ||
  employee?.Employee ||
  employee?.employee_name ||
  "-";

const getEmployeePosition = (employee) =>
  employee?.Position ||
  employee?.position ||
  employee?.Positn ||
  employee?.position_name ||
  "-";

const getEmployeeBranch = (employee) =>
  employee?.Branch ||
  employee?.branch ||
  employee?.Division ||
  employee?.division ||
  employee?.brloc ||
  "";

const getEmployeeDepartment = (employee) =>
  employee?.Department || employee?.department || employee?.DeptName || "";

const optionFromEmployees = (mapper) =>
  [...new Set(employees.value.map(mapper).filter(Boolean))].sort();

const buildEmployeeOptions = (rows) =>
  rows.map((employee) => ({
    label: getEmployeeName(employee),
    value: getEmployeeId(employee),
    employee,
  }));

const normalizeOption = (option) =>
  typeof option === "object" ? option.label || option.value : option;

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

const normalizeDateString = (value) => {
  if (!value) {
    return "";
  }

  return String(value).slice(0, 10).replace(/\//g, "-");
};

const getPostedStatus = (postDate) => {
  const scheduledPostDate = normalizeDateString(postDate);

  if (!scheduledPostDate) {
    return 0;
  }

  return scheduledPostDate === getTodayDateString() ? 1 : 0;
};

const firstAssignedEvaluatorId = (...evaluatorIds) =>
  evaluatorIds.map((evaluatorId) => Number(evaluatorId || 0)).find(Boolean) || 0;

const closePopup = (popup) => {
  popup?.hide?.();
};

const closePeriodPopupAfterMonthSelect = (value, reason, popup) => {
  if (reason === "month" && /^\d{4}-\d{2}$/.test(String(value ?? ""))) {
    closePopup(popup);
  }
};

const loadOptions = async () => {
  loadingOptions.value = true;

  try {
    const [
      employeeResponse,
      evaluatorResponse,
      finalEvaluatorResponse,
      branchResponse,
      departmentResponse,
    ] =
      await Promise.allSettled([
        api.get("/api/utility/libraries/employees/Active"),
        api.get("/api/utility/libraries/evaluators"),
        api.get("/api/utility/libraries/final-evaluators"),
        api.get("/api/utility/libraries/branches/0/all"),
        api.get("/api/utility/libraries/departments"),
      ]);

    if (employeeResponse.status === "fulfilled") {
      employees.value = toArray(employeeResponse.value.data);
    } else {
      const fallbackEmployees = await api.get(
        "/api/utility/employee-information/get-all-employees/Active"
      );
      employees.value = toArray(fallbackEmployees.data);
    }
    employeeOptions.value = buildEmployeeOptions(employees.value);
    allEvaluatorOptions.value =
      evaluatorResponse.status === "fulfilled"
        ? buildEmployeeOptions(toArray(evaluatorResponse.value.data))
        : buildEmployeeOptions(employees.value);
    evaluatorOptions.value = [...allEvaluatorOptions.value];
    allFinalEvaluatorOptions.value =
      finalEvaluatorResponse.status === "fulfilled"
        ? buildEmployeeOptions(toArray(finalEvaluatorResponse.value.data))
        : allEvaluatorOptions.value;
    finalEvaluatorOptions.value = [...allFinalEvaluatorOptions.value];

    allBranchOptions.value =
      branchResponse.status === "fulfilled"
        ? toArray(branchResponse.value.data).map(
            (branch) => branch.BrLoc || branch.brloc || branch.Branch || branch
          )
        : optionFromEmployees(getEmployeeBranch);
    branchOptions.value = [...allBranchOptions.value];

    allDepartmentOptions.value =
      departmentResponse.status === "fulfilled"
        ? toArray(departmentResponse.value.data).map(
            (department) =>
              department.Department ||
              department.department ||
              department.DeptName ||
              department.deptName ||
              department
          )
        : optionFromEmployees(getEmployeeDepartment);
    departmentOptions.value = [...allDepartmentOptions.value];
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Unable to load recopy options.",
    });
  } finally {
    loadingOptions.value = false;
  }
};

const filterEmployees = (value, update) => {
  update(() => {
    const needle = value.toLowerCase();
    const rows = employees.value.filter((employee) =>
      getEmployeeName(employee).toLowerCase().includes(needle)
    );

    employeeOptions.value = buildEmployeeOptions(rows);
  });
};

const filterBranches = (value, update) => {
  update(() => {
    const needle = value.toLowerCase();
    branchOptions.value = allBranchOptions.value.filter((branch) =>
      String(normalizeOption(branch)).toLowerCase().includes(needle)
    );
  });
};

const filterDepartments = (value, update) => {
  update(() => {
    const needle = value.toLowerCase();
    departmentOptions.value = allDepartmentOptions.value.filter((department) =>
      String(normalizeOption(department)).toLowerCase().includes(needle)
    );
  });
};

const filterEvaluatorOptions = (source, target) => (value, update) => {
  update(() => {
    const needle = value.toLowerCase();
    target.value = source.value.filter((option) =>
      String(normalizeOption(option)).toLowerCase().includes(needle)
    );
  });
};

const filterEvaluators = filterEvaluatorOptions(
  allEvaluatorOptions,
  evaluatorOptions
);

const filterFinalEvaluators = filterEvaluatorOptions(
  allFinalEvaluatorOptions,
  finalEvaluatorOptions
);

const resetJobDescriptionState = () => {
  jobDescriptionRequestId += 1;
  loadingJobDescription.value = false;
  jobDescriptionHierarchy.value = [];
  jobDescriptionError.value = "";
  newEvaluationBlocked.value = false;
  newEvaluationBlockMessage.value = "";
};

const setExistingEvaluationBlock = (message) => {
  newEvaluationBlocked.value = true;
  newEvaluationBlockMessage.value =
    message ||
    "This employee already has an evaluation for the same position. Please use Recopy Evaluation instead.";
  jobDescriptionHierarchy.value = [];
  jobDescriptionError.value = "";
};

const promptEncodeJobDescription = (message) => {
  $q.dialog({
    title: "Job Description",
    message:
      message ||
      "No job description found for this position. Do you want to encode it now?",
    ok: {
      label: "Yes",
      color: "primary",
      noCaps: true,
    },
    cancel: {
      label: "No",
      flat: true,
      noCaps: true,
    },
    persistent: true,
  }).onOk(() => {
    router.push({ name: "hr-route-position-dashboard" });
  });
};

const loadJobDescriptionHierarchy = async (selectedOption) => {
  const requestId = jobDescriptionRequestId + 1;
  resetJobDescriptionState();

  const empid = getEmployeeId(selectedOption?.employee || selectedOption);

  if (!empid) {
    return;
  }

  loadingJobDescription.value = true;

  try {
    let response;

    try {
      response = await api.get(`/api/evaluation/job-description/${empid}`);
    } catch (error) {
      if (error?.response?.status !== 404) {
        throw error;
      }

      response = await api.get(
        `/api/tasks/organizational-chart/show-job-description/${empid}`
      );
    }

    const payload = response.data;

    if (requestId !== jobDescriptionRequestId) {
      return;
    }

    if (payload?.has_existing_evaluation || payload?.existingEvaluation) {
      setExistingEvaluationBlock(payload?.message);
      return;
    }

    jobDescriptionHierarchy.value = normalizeJobDescriptionPayload(
      payload?.jd || payload
    );

    if (!jobDescriptionHierarchy.value.length) {
      jobDescriptionError.value =
        payload?.message ||
        "No job description found for this employee's current position.";

      if (payload?.should_encode_job_description) {
        promptEncodeJobDescription(payload?.message);
      }
    }
  } catch (error) {
    if (requestId !== jobDescriptionRequestId) {
      return;
    }

    if (error?.response?.status === 409) {
      setExistingEvaluationBlock(error?.response?.data?.message);
      return;
    }

    jobDescriptionHierarchy.value = [];
    jobDescriptionError.value =
      error?.response?.data?.message ||
      "Unable to load the job description.";
  } finally {
    if (requestId === jobDescriptionRequestId) {
      loadingJobDescription.value = false;
    }
  }
};

const loadBatchEmployees = async () => {
  if (
    !perBatch.branch ||
    !perBatch.department ||
    !perBatch.evaluationType ||
    !perBatch.sourceFrom ||
    !perBatch.sourceTo
  ) {
    batchEmployees.value = [];
    selectedBatchEmployees.value = [];
    return;
  }

  loadingBatchEmployees.value = true;

  try {
    const response = await api.get("/api/evaluation/employees", {
      params: {
        branch: perBatch.branch,
        department: perBatch.department,
        prevtype: perBatch.evaluationType,
        prevfrom: perBatch.sourceFrom,
        prevto: perBatch.sourceTo,
      },
    });

    batchEmployees.value = toArray(response.data);

    if (!batchEmployees.value.length) {
      $q.notify({
        type: "warning",
        message: "No employees found for the selected recopy filters.",
      });
    }
  } catch (error) {
    batchEmployees.value = [];
    $q.notify({
      type: "negative",
      message:
        error?.response?.data?.message ||
        "Unable to load employees for batch recopy.",
    });
  } finally {
    selectedBatchEmployees.value = [];
    loadingBatchEmployees.value = false;
  }
};

watch(
  () => [
    perBatch.branch,
    perBatch.department,
    perBatch.evaluationType,
    perBatch.sourceFrom,
    perBatch.sourceTo,
  ],
  () => {
    if (activeTab.value === "batch") {
      loadBatchEmployees();
    }
  }
);

watch(activeTab, (tab) => {
  if (tab === "batch") {
    loadBatchEmployees();
  }
});

watch(
  () => perEmployee.employee,
  (employee) => {
    if (activeTab.value === "employee") {
      loadJobDescriptionHierarchy(employee);
    }
  }
);

const missingCommonFields = () => {
  const missing = [];

  if (activeTab.value === "employee") {
    return missing;
  }

  if (!common.evaluationType) missing.push("Evaluation Type");
  if (!common.periodFrom) missing.push("Period Cover From");
  if (!common.periodTo) missing.push("Period Cover To");
  if (!common.effectivityDate) missing.push("Effectivity Date");
  if (!common.finalEvaluator) missing.push("Final Evaluator");

  return missing;
};

const validate = () => {
  const missing = missingCommonFields();

  if (activeTab.value === "employee") {
    if (newEvaluationBlocked.value) {
      $q.notify({
        type: "warning",
        message: newEvaluationBlockMessage.value,
      });

      return false;
    }

    if (!perEmployee.employee) missing.push("Employee");
    if (perEmployee.employee && !getEmployeeId(perEmployee.employee.employee)) {
      missing.push("Valid employee ID");
    }
    if (loadingJobDescription.value) missing.push("Job Description loading");
    if (
      perEmployee.employee &&
      !loadingJobDescription.value &&
      !jobDescriptionHierarchy.value.length
    ) {
      $q.notify({
        type: "warning",
        message:
          jobDescriptionError.value ||
          "Please encode a job description before saving this evaluation.",
      });

      promptEncodeJobDescription(jobDescriptionError.value);

      return false;
    }

    if (!perEmployee.evaluationType) missing.push("Evaluation Type");
    if (!perEmployee.periodFrom) missing.push("Period Cover From");
    if (!perEmployee.periodTo) missing.push("Period Cover To");
    if (!perEmployee.effectivityDate) missing.push("Effectivity Date");
    if (!perEmployee.finalEvaluator) missing.push("Final Evaluator");
  }

  if (activeTab.value === "batch") {
    if (!perBatch.branch) missing.push("Branch");
    if (!perBatch.department) missing.push("Department");
    if (!perBatch.evaluationType) missing.push("Source Evaluation Type");
    if (!perBatch.sourceFrom) missing.push("Source Period From");
    if (!perBatch.sourceTo) missing.push("Source Period To");
    if (!selectedBatchEmployees.value.length)
      missing.push("Selected employees");
    if (selectedBatchEmployees.value.some((employee) => !getEmployeeId(employee))) {
      missing.push("Valid employee ID");
    }

    if (!common.finalEvaluator) missing.push("Final Evaluator");
  }

  if (missing.length) {
    $q.notify({
      type: "negative",
      message: `Please complete: ${missing.join(", ")}`,
    });

    return false;
  }

  return true;
};

const selectedEmployees = computed(() => {
  if (activeTab.value === "employee") {
    return perEmployee.employee?.employee
      ? [perEmployee.employee.employee]
      : [];
  }

  return selectedBatchEmployees.value;
});

const submitAction = computed(() =>
  activeTab.value === "employee"
    ? {
        label: "Save",
        icon: "save",
        confirmTitle: "Confirm Save",
        successMessage: "Performance evaluation saved successfully.",
      }
    : {
        label: "Recopy",
        icon: "content_copy",
        confirmTitle: "Confirm Recopy",
        successMessage: "Evaluation recopy completed successfully.",
      }
);

const buildPayload = (employee) => {
  const posted = getPostedStatus(common.postDate);
  const forwardto = firstAssignedEvaluatorId(
    common.firstEvaluator,
    common.secondEvaluator,
    common.finalEvaluator
  );

  return {
    empid: Number(getEmployeeId(employee)),
    prevtype:
      activeTab.value === "employee"
        ? perEmployee.evaluationType
        : perBatch.evaluationType,
    prevto:
      activeTab.value === "employee"
        ? perEmployee.periodTo
        : perBatch.sourceTo,
    prevfrom:
      activeTab.value === "employee"
        ? perEmployee.periodFrom
        : perBatch.sourceFrom,
    etype: common.evaluationType,
    to: common.periodFrom,
    from: common.periodTo,
    post: common.postDate,
    Posted: posted,
    posted,
    Final: 0,
    final: 0,
    forwardto,
    forward_to: forwardto,
    effectivity: common.effectivityDate,
    first: Number(common.firstEvaluator || 0),
    second: Number(common.secondEvaluator || 0),
    third: Number(common.finalEvaluator || 0),
    UserID: emp_id,
  };
};

const buildDefaultEvaluationBody = (employee) => {
  const empid = Number(getEmployeeId(employee));
  const headuid = firstAssignedEvaluatorId(
    perEmployee.firstEvaluator,
    perEmployee.secondEvaluator,
    perEmployee.finalEvaluator
  );

  return defaultEvaluationAttributeGroups.flatMap((group) =>
    group.attributes.map((attribute, index) => ({
      empid,
      head: `${empid}${group.code}`,
      code: group.code,
      sub: 0,
      attribute,
      type: perEmployee.evaluationType,
      punctual: 0,
      accuracy: 0,
      startperiod: perEmployee.periodFrom,
      endperiod: perEmployee.periodTo,
      evaluatorremarks: " ",
      headuid,
      ordinal: index + 1,
      group: group.title,
    }))
  );
};

const buildNewEvaluationPayload = (employee) => {
  const posted = getPostedStatus(perEmployee.postDate);
  const forwardto = firstAssignedEvaluatorId(
    perEmployee.firstEvaluator,
    perEmployee.secondEvaluator,
    perEmployee.finalEvaluator
  );

  return {
    empid: Number(getEmployeeId(employee)),
    etype: perEmployee.evaluationType,
    to: perEmployee.periodFrom,
    from: perEmployee.periodTo,
    post: perEmployee.postDate,
    Posted: posted,
    posted,
    Final: 0,
    final: 0,
    forwardto,
    forward_to: forwardto,
    effectivity: perEmployee.effectivityDate,
    first: Number(perEmployee.firstEvaluator || 0),
    second: Number(perEmployee.secondEvaluator || 0),
    third: Number(perEmployee.finalEvaluator || 0),
    evaluatorbody: buildDefaultEvaluationBody(employee),
    UserID: emp_id,
  };
};

const resetProgress = () => {
  progress.current = 0;
  progress.total = 0;
  progress.percent = 0;
  progress.currentEmployee = "";
};

const resetEmployeeForm = () => {
  Object.assign(perEmployee, {
    employee: null,
    evaluationType: null,
    periodFrom: null,
    periodTo: null,
    effectivityDate: null,
    postDate: null,
    firstEvaluator: null,
    secondEvaluator: null,
    finalEvaluator: null,
  });

  resetJobDescriptionState();
};

const resetBatchForm = () => {
  Object.assign(perBatch, {
    branch: null,
    department: null,
    evaluationType: null,
    sourceFrom: null,
    sourceTo: null,
  });

  Object.assign(common, {
    evaluationType: null,
    periodFrom: null,
    periodTo: null,
    effectivityDate: null,
    postDate: null,
    firstEvaluator: null,
    secondEvaluator: null,
    finalEvaluator: null,
  });

  batchEmployees.value = [];
  selectedBatchEmployees.value = [];
};

const resetCompletedForm = () => {
  if (activeTab.value === "employee") {
    resetEmployeeForm();
  } else {
    resetBatchForm();
  }

  employeeOptions.value = buildEmployeeOptions(employees.value);
  evaluatorOptions.value = [...allEvaluatorOptions.value];
  finalEvaluatorOptions.value = [...allFinalEvaluatorOptions.value];
  resetProgress();
};

const submit = () => {
  if (!validate()) {
    return;
  }

  $q.dialog({
    title: submitAction.value.confirmTitle,
    message: "Are you sure you want to proceed?",
    cancel: true,
    persistent: true,
  }).onOk(processRecopy);
};

const getApiErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  (activeTab.value === "employee"
    ? "Unable to save new evaluation."
    : "Unable to complete evaluation recopy.");

const processRecopy = async () => {
  const rows = selectedEmployees.value;

  processing.value = true;
  progress.current = 0;
  progress.total = rows.length;
  progress.percent = 0;
  progress.currentEmployee = "";

  try {
    for (const [index, employee] of rows.entries()) {
      progress.current = index + 1;
      progress.currentEmployee = getEmployeeName(employee);
      progress.percent = progress.current / progress.total;

      const payload =
        activeTab.value === "employee"
          ? buildNewEvaluationPayload(employee)
          : buildPayload(employee);
      const endpoint =
        activeTab.value === "employee"
          ? "/api/evaluation/create-single"
          : "/api/evaluation/recopy-single";

      await api.post(endpoint, payload);
    }

    $q.notify({
      type: "positive",
      message: submitAction.value.successMessage,
    });
    resetCompletedForm();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: getApiErrorMessage(error),
    });
  } finally {
    processing.value = false;
  }
};

onMounted(() => {
  resetProgress();
  loadOptions();
});
</script>

<template>
  <PageWrapper>
    <div class="flex q-mb-md">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>

    <q-card flat bordered class="recopy-page-card">
      <q-card-section>
        <q-tabs
          v-model="activeTab"
          dense
          align="justify"
          class="text-primary recopy-tabs"
          indicator-color="primary"
        >
          <q-tab name="employee" label="New Evaluation" />
          <q-tab name="batch" label="Recopy Evaluation" />
        </q-tabs>

        <q-separator class="q-mb-md" />

        <q-tab-panels v-model="activeTab" animated>
          <q-tab-panel name="employee" class="q-pa-none">
            <div class="row q-col-gutter-md">
              <div class="col-12">
                <q-select
                  v-model="perEmployee.employee"
                  :options="employeeOptions"
                  :loading="loadingOptions"
                  use-input
                  fill-input
                  hide-selected
                  outlined
                  dense
                  label="Employee Name"
                  @filter="filterEmployees"
                />
              </div>
              <div v-if="perEmployee.employee" class="col-12">
                <div class="jd-hierarchy">
                  <div class="row items-center q-mb-sm">
                    <q-icon
                      name="description"
                      color="primary"
                      size="20px"
                      class="q-mr-xs"
                    />
                    <div class="text-subtitle2">Job Description</div>
                    <q-space />
                    <q-spinner v-if="loadingJobDescription" color="primary" size="20px" />
                  </div>

                  <q-banner
                    v-if="newEvaluationBlocked"
                    dense
                    rounded
                    class="bg-orange-1 text-orange-10 q-mb-sm"
                  >
                    {{ newEvaluationBlockMessage }}
                  </q-banner>

                  <q-banner
                    v-else-if="jobDescriptionError && !loadingJobDescription"
                    dense
                    rounded
                    class="bg-grey-2 text-grey-8 q-mb-sm"
                  >
                    {{ jobDescriptionError }}
                  </q-banner>

                  <q-markup-table
                    v-else
                    flat
                    dense
                    class="jd-hierarchy-table"
                  >
                    <tbody>
                      <template
                        v-for="(parent, parentIndex) in sortedJobDescriptionHierarchy"
                        :key="parent.id || parent.ID"
                      >
                        <tr class="jd-parent-row">
                          <td colspan="2">
                            <div class="jd-parent-text">
                              {{
                                getJobDescriptionOrder(parent) ||
                                parentIndex + 1
                              }}.
                              {{ getJobDescriptionText(parent) }}
                            </div>
                          </td>
                        </tr>
                        <tr
                          v-for="child in parent.children || []"
                          :key="child.id || child.ID"
                          class="jd-child-row"
                        >
                          <td class="jd-child-number"></td>
                          <td class="jd-child-description">
                            <div class="jd-child-text">
                              {{ getJobDescriptionText(child) }}
                            </div>
                          </td>
                        </tr>
                      </template>
                    </tbody>
                  </q-markup-table>
                </div>
              </div>
              <div class="col-12">
                <div class="text-subtitle2 q-mt-sm">Evaluation Setup</div>
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perEmployee.evaluationType"
                  :options="evaluationTypes"
                  outlined
                  dense
                  label="Evaluation Type"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  :model-value="formatPeriodCover(perEmployee.periodFrom)"
                  outlined
                  dense
                  readonly
                  label="Period Cover From"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="newPeriodFromPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perEmployee.periodFrom"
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
                                newPeriodFromPopup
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
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  :model-value="formatPeriodCover(perEmployee.periodTo)"
                  outlined
                  dense
                  readonly
                  label="Period Cover To"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="newPeriodToPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perEmployee.periodTo"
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
                                newPeriodToPopup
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
              </div>
              <div class="col-12 col-md-6">
                <q-input
                  v-model="perEmployee.effectivityDate"
                  outlined
                  dense
                  readonly
                  label="Effectivity Date"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="newEffectivityPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perEmployee.effectivityDate"
                          mask="YYYY-MM-DD"
                          @update:model-value="closePopup(newEffectivityPopup)"
                        >
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup label="Close" color="primary" flat />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-md-6">
                <q-input
                  v-model="perEmployee.postDate"
                  outlined
                  dense
                  readonly
                  label="Post Date"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="newPostDatePopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perEmployee.postDate"
                          mask="YYYY-MM-DD"
                          @update:model-value="closePopup(newPostDatePopup)"
                        >
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup label="Close" color="primary" flat />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perEmployee.firstEvaluator"
                  :options="evaluatorOptions"
                  outlined
                  dense
                  use-input
                  fill-input
                  hide-selected
                  emit-value
                  map-options
                  label="First Evaluator"
                  @filter="filterEvaluators"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perEmployee.secondEvaluator"
                  :options="evaluatorOptions"
                  outlined
                  dense
                  use-input
                  fill-input
                  hide-selected
                  emit-value
                  map-options
                  label="Second Evaluator"
                  @filter="filterEvaluators"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perEmployee.finalEvaluator"
                  :options="finalEvaluatorOptions"
                  outlined
                  dense
                  use-input
                  fill-input
                  hide-selected
                  emit-value
                  map-options
                  label="Final Evaluator"
                  @filter="filterFinalEvaluators"
                />
              </div>
            </div>
          </q-tab-panel>

          <q-tab-panel name="batch" class="q-pa-none">
            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-6">
                <q-select
                  v-model="perBatch.branch"
                  :options="branchOptions"
                  :loading="loadingOptions"
                  use-input
                  fill-input
                  hide-selected
                  outlined
                  dense
                  clearable
                  label="Branch"
                  @filter="filterBranches"
                />
              </div>
              <div class="col-12 col-md-6">
                <q-select
                  v-model="perBatch.department"
                  :options="departmentOptions"
                  :loading="loadingOptions"
                  use-input
                  fill-input
                  hide-selected
                  outlined
                  dense
                  clearable
                  label="Department"
                  @filter="filterDepartments"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perBatch.evaluationType"
                  :options="evaluationTypes"
                  outlined
                  dense
                  label="Evaluation Type"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  :model-value="formatPeriodCover(perBatch.sourceFrom)"
                  outlined
                  dense
                  readonly
                  label="Period Cover From"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="recopySourceFromPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perBatch.sourceFrom"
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
                                recopySourceFromPopup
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
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  :model-value="formatPeriodCover(perBatch.sourceTo)"
                  outlined
                  dense
                  readonly
                  label="Period Cover To"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="recopySourceToPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perBatch.sourceTo"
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
                                recopySourceToPopup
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
              </div>
              <div class="col-12">
                <q-table
                  v-model:selected="selectedBatchEmployees"
                  :rows="batchEmployees"
                  :columns="batchColumns"
                  :loading="loadingBatchEmployees"
                  row-key="EmpID"
                  selection="multiple"
                  flat
                  bordered
                  dense
                  :rows-per-page-options="[5, 10, 20]"
                  no-data-label="Select branch, department, evaluation type, and source period to load employees."
                />
              </div>
            </div>
          </q-tab-panel>
        </q-tab-panels>
      </q-card-section>

      <q-separator />

      <q-card-section v-if="activeTab === 'batch'">
        <div class="text-subtitle2 q-mb-sm">Evaluation Setup</div>
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-4">
            <q-select
              v-model="common.evaluationType"
              :options="evaluationTypes"
              outlined
              dense
              label="Evaluation Type"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              :model-value="formatPeriodCover(common.periodFrom)"
              outlined
              dense
              readonly
              label="Period Cover From"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    ref="recopyTargetFromPopup"
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="common.periodFrom"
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
                            recopyTargetFromPopup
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
          </div>
          <div class="col-12 col-md-4">
            <q-input
              :model-value="formatPeriodCover(common.periodTo)"
              outlined
              dense
              readonly
              label="Period Cover To"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    ref="recopyTargetToPopup"
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="common.periodTo"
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
                            recopyTargetToPopup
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
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="common.effectivityDate"
              outlined
              dense
              readonly
              label="Effectivity Date"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    ref="recopyEffectivityPopup"
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="common.effectivityDate"
                      mask="YYYY-MM-DD"
                      @update:model-value="closePopup(recopyEffectivityPopup)"
                    >
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Close" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="common.postDate"
              outlined
              dense
              readonly
              label="Post Date"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    ref="recopyPostDatePopup"
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="common.postDate"
                      mask="YYYY-MM-DD"
                      @update:model-value="closePopup(recopyPostDatePopup)"
                    >
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Close" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="common.firstEvaluator"
              :options="evaluatorOptions"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              emit-value
              map-options
              label="First Evaluator"
              @filter="filterEvaluators"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="common.secondEvaluator"
              :options="evaluatorOptions"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              emit-value
              map-options
              label="Second Evaluator"
              @filter="filterEvaluators"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="common.finalEvaluator"
              :options="finalEvaluatorOptions"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              emit-value
              map-options
              label="Final Evaluator"
              @filter="filterFinalEvaluators"
            />
          </div>
        </div>
      </q-card-section>

      <q-card-section v-if="processing" class="q-pt-none">
        <q-linear-progress
          rounded
          size="10px"
          :value="progress.percent"
          color="primary"
        />
        <div class="row items-center q-mt-sm text-caption text-grey-8">
          <div>Processing {{ progress.current }} / {{ progress.total }}</div>
          <q-space />
          <div>Current: {{ progress.currentEmployee }}</div>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions align="right">
        <q-btn
          color="primary"
          :icon="submitAction.icon"
          :label="submitAction.label"
          no-caps
          :loading="processing"
          :disable="
            processing || (activeTab === 'employee' && newEvaluationBlocked)
          "
          @click="submit"
        />
      </q-card-actions>
    </q-card>

    <LoadingComponent :isSubmitting="processing" />
  </PageWrapper>
</template>

<style scoped>
.recopy-page-card {
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.recopy-tabs {
  border: 1px solid #e8edf3;
  border-radius: 8px;
}

.jd-hierarchy {
  border-radius: 2px;
  background: #ffffff;
  padding: 10px;
}

.jd-hierarchy-table {
  overflow: hidden;
  border-radius: 0;
}

.jd-hierarchy-table :deep(table) {
  border-collapse: collapse;
}

.jd-hierarchy-table :deep(td) {
  border: 0;
}

.jd-hierarchy-table :deep(tbody tr:hover td) {
  background: inherit;
}

.jd-parent-row td,
.jd-child-row td {
  padding: 3px 8px;
}

.jd-parent-row td {
  background: #f5f6f8;
}

.jd-parent-row:first-child td {
  border-top: 0;
}

.jd-parent-text {
  color: #1f2937;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.25;
}

.jd-child-number {
  background: #ffffff;
  vertical-align: middle;
  width: 46px;
}

.jd-child-description {
  background: #ffffff;
  vertical-align: top;
}

.jd-child-text {
  color: #111827;
  font-weight: 400;
  line-height: 1.25;
  min-height: 18px;
  text-align: left;
}
</style>
