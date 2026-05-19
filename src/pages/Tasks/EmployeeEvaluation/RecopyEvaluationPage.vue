<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { api } from "src/boot/axios";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";

const $q = useQuasar();
const router = useRouter();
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

const getEmployeeId = (employee) =>
  employee?.EmpID ||
  employee?.empid ||
  employee?.EmployeeEmpID ||
  employee?.employee_id ||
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

const closePopup = (popup) => {
  popup?.hide?.();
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

const missingCommonFields = () => {
  const missing = [];

  if (activeTab.value === "employee") {
    return missing;
  }

  if (!common.evaluationType) missing.push("Evaluation Type");
  if (!common.periodFrom) missing.push("Period Cover From");
  if (!common.periodTo) missing.push("Period Cover To");
  if (!common.effectivityDate) missing.push("Effectivity Date");
  if (!common.postDate) missing.push("Post Date");
  if (!common.firstEvaluator) missing.push("First Evaluator");
  if (!common.secondEvaluator) missing.push("Second Evaluator");
  if (!common.finalEvaluator) missing.push("Final Evaluator");

  return missing;
};

const validate = () => {
  const missing = missingCommonFields();

  if (activeTab.value === "employee") {
    if (!perEmployee.employee) missing.push("Employee");
    if (!perEmployee.evaluationType) missing.push("Evaluation Type");
    if (!perEmployee.periodFrom) missing.push("Period Cover From");
    if (!perEmployee.periodTo) missing.push("Period Cover To");
    if (!perEmployee.effectivityDate) missing.push("Effectivity Date");
    if (!perEmployee.postDate) missing.push("Post Date");
    if (!perEmployee.firstEvaluator) missing.push("First Evaluator");
    if (!perEmployee.secondEvaluator) missing.push("Second Evaluator");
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

const buildPayload = (employee) => ({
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
  effectivity: common.effectivityDate,
  first: Number(common.firstEvaluator || 0),
  second: Number(common.secondEvaluator || 0),
  third: Number(common.finalEvaluator || 0),
});

const buildNewEvaluationPayload = (employee) => ({
  empid: Number(getEmployeeId(employee)),
  etype: perEmployee.evaluationType,
  to: perEmployee.periodFrom,
  from: perEmployee.periodTo,
  post: perEmployee.postDate,
  effectivity: perEmployee.effectivityDate,
  first: Number(perEmployee.firstEvaluator || 0),
  second: Number(perEmployee.secondEvaluator || 0),
  third: Number(perEmployee.finalEvaluator || 0),
});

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
      message: "Unable to complete evaluation recopy.",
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
                  label="Employee"
                  @filter="filterEmployees"
                />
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
                          @update:model-value="closePopup(newPeriodFromPopup)"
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
                          @update:model-value="closePopup(newPeriodToPopup)"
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
                          @update:model-value="closePopup(recopySourceFromPopup)"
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
                          @update:model-value="closePopup(recopySourceToPopup)"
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
                      @update:model-value="closePopup(recopyTargetFromPopup)"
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
                      @update:model-value="closePopup(recopyTargetToPopup)"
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
          :disable="processing"
          @click="submit"
        />
      </q-card-actions>
    </q-card>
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
</style>
