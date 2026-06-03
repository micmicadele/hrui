<script setup>
import { computed, ref, watch } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useEvaluationMonitoringStore } from "src/stores/Tasks/EmployeeEvaluation/evaluation-monitoring-store";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { usePrintBlob } from "src/composables/usePrintBlob";

const props = defineProps({
  modelValue: Boolean,
  employee: {
    type: Object,
    default: null,
  },
});

const $q = useQuasar();
const evaluationMonitoringStore = useEvaluationMonitoringStore();
const { notifyError } = useAsyncAction();
const { openBlobUrl } = usePrintBlob();
const emp_id = SessionStorage.getItem("auth-store");

const loading = ref(false);
const loaded = ref(false);
const history = ref([]);
const filters = ref({
  year: null,
});
const pagination = ref({
  page: 1,
  rowsPerPage: 3,
});

const getEmployeeId = (row) =>
  row?.EmpID ||
  row?.EmpId ||
  row?.empID ||
  row?.empid ||
  row?.EmployeeEmpID ||
  row?.EmployeeEmpId ||
  row?.employeeEmpID ||
  row?.employee_id ||
  row?.EmployeeID ||
  row?.employeeID ||
  row?.employeeId;

const cleanValue = (value) => String(value ?? "").trim();

const getPosition = (row) =>
  row?.Position ||
  row?.position ||
  row?.Positn ||
  row?.PositionName ||
  row?.position_name ||
  "";

const getType = (row) => cleanValue(row?.Type || row?.evaluation_type || "");

const getStartPeriod = (row) =>
  row?.StartPeriod ||
  row?.Startperiod ||
  row?.start_period ||
  row?.EvalStart ||
  row?.start_date ||
  "";

const getEndPeriod = (row) =>
  row?.EndPeriod ||
  row?.Endperiod ||
  row?.end_period ||
  row?.EvalEnd ||
  row?.end_date ||
  "";

const getYear = (row) => {
  const date =
    getStartPeriod(row) ||
    row?.CreatedDate ||
    row?.created_at ||
    "";
  const yearMatch = String(date).match(/\d{4}/);

  return yearMatch ? Number(yearMatch[0]) : null;
};

const getRowKey = (row) => row?.HeadID || row?.headid || row?.id || row?.ID;

const getPositionId = (row) =>
  row?.position_id ||
  row?.PosID ||
  row?.positionId ||
  row?.pos_id ||
  row?.PositionID ||
  row?.positionID;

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

const getFinalStatus = (row) =>
  Number(row?.Final ?? row?.final ?? 0);

const getProfessionalScore = (row) =>
  Number(row?.ProfAttrib ?? row?.prof_attrib ?? row?.professional_score ?? 0);

const isCancelledEvaluation = (row) =>
  String(row?.erem).trim() === "Inactive" &&
  String(row?.ApprLevel).trim() !== "3";

const isUnratedEvaluation = (row) =>
  getFinalStatus(row) === 1 &&
  !isCancelledEvaluation(row) &&
  getProfessionalScore(row) === 0;

const statusLabel = (row) => {
  if (isCancelledEvaluation(row)) {
    return "CANCELLED";
  }

  if (isUnratedEvaluation(row)) {
    return "UNRATED";
  }

  if (getFinalStatus(row) === 1) {
    return "Posted";
  }

  return "PENDING";
};

const statusColor = (row) =>
  ({
    PENDING: "orange",
    Posted: "green",
    CANCELLED: "red",
    UNRATED: "blue-grey",
  }[statusLabel(row)]);

const displayValue = (value) => {
  if (
    value === 0 ||
    value === "0" ||
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "-";
  }

  return value;
};

const getEvaluatorValue = (row, keys) =>
  displayValue(
    keys.map((key) => row?.[key]).find((value) => value !== undefined)
  );

const optionFrom = (mapper) =>
  [
    ...new Set(history.value.map(mapper).map(cleanValue).filter(Boolean)),
  ].sort();

const yearOptions = computed(() => optionFrom(getYear).sort((a, b) => b - a));

const resetFilters = () => {
  filters.value = {
    year: null,
  };
};

const filteredHistory = computed(() =>
  history.value.filter(
    (row) =>
      !filters.value.year || Number(getYear(row)) === Number(filters.value.year)
  )
);

const normalizeHistoryRow = (row) => ({
  ...row,
  HeadID: getRowKey(row),
  PosID: getPositionId(row),
  Position: cleanValue(getPosition(row)),
  Type: cleanValue(getType(row)),
  StartPeriod: cleanValue(getStartPeriod(row)),
  EndPeriod: cleanValue(getEndPeriod(row)),
  FirstEvaluator: getEvaluatorValue(row, [
    "FirstEvaluator",
    "first_evaluator",
    "Evaluator1",
    "firstEvaluator",
    "Firstevaluate",
  ]),
  SecondEvaluator: getEvaluatorValue(row, [
    "SecondEvaluator",
    "second_evaluator",
    "Evaluator2",
    "secondEvaluator",
    "Secondevaluate",
  ]),
  ThirdEvaluator: getEvaluatorValue(row, [
    "ThirdEvaluator",
    "third_evaluator",
    "Evaluator3",
    "thirdEvaluator",
    "Thirdevaluate",
  ]),
  Status: statusLabel(row),
});

const columns = [
  {
    name: "id",
    label: "ID",
    align: "left",
    field: (row) => row?.HeadID || "-",
    sortable: true,
  },
  {
    name: "position",
    label: "POSITION",
    align: "left",
    field: (row) => row?.Position || "-",
    sortable: true,
  },
  {
    name: "evaluationType",
    label: "EVALUATION TYPE",
    align: "left",
    field: (row) => row?.Type || "-",
    sortable: true,
  },
  {
    name: "startPeriod",
    label: "START PERIOD",
    align: "left",
    field: (row) => row?.StartPeriod || "-",
    sortable: true,
  },
  {
    name: "endPeriod",
    label: "END PERIOD",
    align: "left",
    field: (row) => row?.EndPeriod || "-",
    sortable: true,
  },
  {
    name: "firstEvaluator",
    label: "FIRST EVALUATOR",
    align: "left",
    field: (row) => row?.FirstEvaluator || "-",
    sortable: true,
  },
  {
    name: "secondEvaluator",
    label: "SECOND EVALUATOR",
    align: "left",
    field: (row) => row?.SecondEvaluator || "-",
    sortable: true,
  },
  {
    name: "thirdEvaluator",
    label: "THIRD EVALUATOR",
    align: "left",
    field: (row) => row?.ThirdEvaluator || "-",
    sortable: true,
  },
  {
    name: "status",
    label: "STATUS",
    align: "left",
    field: (row) => row?.Status || statusLabel(row),
    sortable: true,
  },
  {
    name: "action",
    label: "ACTION",
    align: "center",
  },
];

const printEvaluation = async (row) => {
  const evaluationId = getRowKey(row);

  if (!evaluationId) {
    notifyError(null, "Please choose valid evaluation ID!");
    return;
  }

  loading.value = true;

  try {
    const response = await evaluationMonitoringStore.printEvaluation(
      evaluationId,
      { UserID: emp_id }
    );
    openBlobUrl(response, `individual_printing_result_${evaluationId}`);
  } catch (error) {
    notifyError(error, "Printing has failed!");
  } finally {
    loading.value = false;
  }
};

const printJobDescription = async (row) => {
  const positionId = getPositionId(row);
  const evaluationId = getRowKey(row);
  const employeeSource = props.employee || {};
  const employeeId = getEmployeeId(row) || getEmployeeId(employeeSource);

  if (!positionId) {
    notifyError(null, "No job description found for this employee.");
    return;
  }

  if (!employeeId) {
    notifyError(null, "Please choose a valid employee.");
    return;
  }

  loading.value = true;

  try {
    const response = await evaluationMonitoringStore.printJobDescription({
      position_id: positionId,
      evaluation_id: evaluationId,
      head_id: evaluationId,
      HeadID: evaluationId,
      name: getEmployeeName(row) || getEmployeeName(employeeSource),
      branch: getEmployeeBranch(row) || getEmployeeBranch(employeeSource),
      department:
        getEmployeeDepartment(row) || getEmployeeDepartment(employeeSource),
      company: getEmployeeCompany(row) || getEmployeeCompany(employeeSource),
      empid: employeeId,
      UserID: emp_id,
    });
    openBlobUrl(response, `job_description_${positionId}`);
  } catch (error) {
    notifyError(error, "Error printing job description.");
  } finally {
    loading.value = false;
  }
};

const loadHistory = async () => {
  const empid = getEmployeeId(props.employee);
  const excludeHeadId = getRowKey(props.employee);

  history.value = [];
  loaded.value = false;

  if (!empid) {
    loading.value = false;
    loaded.value = true;
    return;
  }

  loading.value = true;

  try {
    const response = await evaluationMonitoringStore.getEmployeeEvaluationHistory(
      empid,
      excludeHeadId ? { exclude_headid: excludeHeadId } : {}
    );

    history.value = Array.isArray(response)
      ? response.map(normalizeHistoryRow)
      : [];
  } catch (error) {
    history.value = [];
    $q.notify({
      type: "negative",
      message: "Unable to load evaluation history.",
    });
  } finally {
    loading.value = false;
    loaded.value = true;
  }
};

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      resetFilters();
      loadHistory();
    }
  },
  { immediate: true }
);

watch(
  () => [getEmployeeId(props.employee), getRowKey(props.employee)],
  () => {
    if (props.modelValue) {
      resetFilters();
      loadHistory();
    }
  }
);
</script>

<template>
  <q-slide-transition>
    <div v-show="modelValue" class="inline-history-panel">
      <div class="history-filter-row">
        <q-select
          v-model="filters.year"
          :options="yearOptions"
          dense
          outlined
          clearable
          label="Year"
          class="history-control history-control--sm"
        />
      </div>

      <q-table
        :rows="filteredHistory"
        :columns="columns"
        :row-key="getRowKey"
        :dense="$q.screen.lt.md"
        :loading="loading"
        v-model:pagination="pagination"
        class="history-table"
        :rows-per-page-options="[3, 10, 20, 50]"
        no-data-label="No evaluation history found."
      >
        <template #no-data>
          <div class="full-width row flex-center text-grey-7 q-pa-lg">
            <template v-if="loading || !loaded">
              <q-spinner color="primary" size="24px" class="q-mr-sm" />
              Loading evaluation history...
            </template>
            <template v-else>
              <q-icon name="history" size="24px" class="q-mr-sm" />
              No evaluation history found.
            </template>
          </div>
        </template>

        <template #body-cell-status="props">
          <q-td :props="props">
            <q-chip dense :color="statusColor(props.row)" text-color="white">
              {{ statusLabel(props.row) }}
            </q-chip>
          </q-td>
        </template>

        <template #body-cell-action="props">
          <q-td :props="props">
            <q-btn
              dense
              round
              flat
              icon="print"
              align="center"
              @click.stop
            >
              <q-tooltip
                content-class="bg-grey-9 text-white"
                :offset="[5, 5]"
              >
                Print Evaluation
              </q-tooltip>
              <q-menu auto-close>
                <q-list dense style="min-width: 180px">
                  <q-item v-close-popup clickable @click.stop="printEvaluation(props.row)">
                    <q-item-section>
                      <div class="history-print-menu-label">
                        <q-icon name="assignment" color="primary" />
                        <span>Evaluation Form</span>
                      </div>
                    </q-item-section>
                  </q-item>
                  <q-item v-close-popup clickable @click.stop="printJobDescription(props.row)">
                    <q-item-section>
                      <div class="history-print-menu-label">
                        <q-icon name="description" color="primary" />
                        <span>Job Description</span>
                      </div>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </div>
  </q-slide-transition>
</template>

<style scoped>
.inline-history-panel {
  background: #f8fafc;
  border: 1px solid #dce5ef;
  border-radius: 8px;
  box-shadow: 0 8px 20px rgba(20, 35, 55, 0.08);
  padding: 14px;
}

.employee-summary-bar {
  align-items: center;
  background: #ffffff;
  border: 1px solid #e8edf3;
  border-radius: 8px;
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 12px;
  padding: 10px 12px;
}

.summary-item {
  min-width: 0;
}

.summary-label {
  color: #6b7280;
  display: block;
  font-size: 11px;
  line-height: 1.2;
}

.summary-value {
  color: #1f2937;
  display: block;
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-filter-row {
  align-items: stretch;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.history-control {
  flex: 1 1 210px;
}

.history-control--sm {
  flex-basis: 150px;
}

.history-action-btn {
  height: 40px;
  min-width: 132px;
}

.history-control :deep(.q-field__control),
.history-control :deep(.q-field__marginal) {
  height: 40px;
  min-height: 40px;
}

.history-table {
  max-height: 420px;
}

.history-table :deep(.q-table__middle) {
  max-height: 350px;
  overflow: auto;
}

.history-table :deep(table) {
  min-width: 1180px;
}

.history-table :deep(thead tr th) {
  background: #ffffff;
  position: sticky;
  top: 0;
  z-index: 1;
}

.history-table :deep(tbody td) {
  white-space: nowrap;
}

.history-table :deep(tbody tr) {
  transition: background-color 0.16s ease;
}

.history-table :deep(tbody tr:hover td) {
  background: #f5f8fc;
}

.history-print-menu-label {
  align-items: center;
  display: inline-flex;
  gap: 8px;
}

@media (max-width: 900px) {
  .employee-summary-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .history-control,
  .history-control--sm,
  .history-action-btn {
    flex: 1 1 100%;
  }
}
</style>
