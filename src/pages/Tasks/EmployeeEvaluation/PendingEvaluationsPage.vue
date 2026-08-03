<script setup>
import { computed, onMounted, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRoute, useRouter } from "vue-router";
import PageWrapper from "src/components/PageWrapper.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { useAuthStore } from "src/stores/auth/auth-store";
import { useEvaluationMonitoringStore } from "src/stores/Tasks/EmployeeEvaluation/evaluation-monitoring-store";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const evaluationStore = useEvaluationMonitoringStore();
const { notifyError } = useAsyncAction();

const loading = ref(false);
const rows = ref([]);
const filter = ref("");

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

const getEvaluationPeriod = (row) => {
  const period =
    row.EvaluationPeriod ||
    row.evaluation_period ||
    row.period_covered ||
    "";

  if (period) {
    return period;
  }

  const startPeriod =
    row.StartPeriod || row.Startperiod || row.start_period || row.startperiod;
  const endPeriod =
    row.EndPeriod || row.Endperiod || row.end_period || row.endperiod;

  return [formatPeriodCover(startPeriod), formatPeriodCover(endPeriod)]
    .filter(Boolean)
    .join(" - ");
};

const columns = [
  {
    name: "employeeName",
    label: "Name",
    field: (row) =>
      row.Wname || row.wname || row.employee_name || row.EmployeeName || "",
    align: "left",
    sortable: true,
  },
  {
    name: "position",
    label: "Position",
    field: (row) =>
      row.Position ||
      row.position ||
      row.position_name ||
      row.PositionName ||
      "",
    align: "left",
    sortable: true,
  },
  {
    name: "division",
    label: "Branch",
    field: (row) => row.Division || row.division || row.branch_name || "",
    align: "left",
    sortable: true,
  },
  {
    name: "evaluationType",
    label: "Evaluation Type",
    field: (row) =>
      row.Type || row.type || row.evaluation_type || row.EvaluationType || "",
    align: "left",
    sortable: true,
  },
  {
    name: "evaluationPeriod",
    label: "Evaluation Period",
    field: getEvaluationPeriod,
    align: "left",
    sortable: true,
  },
  {
    name: "action",
    label: "Action",
    align: "left",
  },
];

const requestedEmployeeId = computed(() => Number(route.params.empid || 0));
const loggedEmployeeId = ref(Number(SessionStorage.getItem("auth-store") || 0));

const normalizeDate = (value) => {
  if (!value) {
    return "";
  }

  return String(value).trim();
};

const getPostDate = (row) =>
  normalizeDate(row.PostDate || row.postdate || row.post_date || row.posted_at);

const getHeaderId = (row) =>
  row.HeadID || row.headid || row.head_id || row.id || row.ID;

const getForwardTo = (row) =>
  Number(
    row.forwardto ?? row.Forwardto ?? row.forward_to ?? row.ForwardTo ?? 0
  );

const isPostedAssessmentForEmployee = (row) =>
  getForwardTo(row) === loggedEmployeeId.value &&
  Number(row.Posted ?? row.posted ?? 0) === 1 &&
  Boolean(getPostDate(row));

const sortByLatestPostDate = (items = []) =>
  [...items].sort((first, second) => {
    const firstTime = Date.parse(getPostDate(first)) || 0;
    const secondTime = Date.parse(getPostDate(second)) || 0;

    return secondTime - firstTime;
  });

const uniqueByHeaderId = (items = []) => {
  const seen = new Set();

  return items.filter((row) => {
    const headId = getHeaderId(row);

    if (!headId || seen.has(headId)) {
      return false;
    }

    seen.add(headId);
    return true;
  });
};

const validateAccess = () => {
  if (
    !loggedEmployeeId.value ||
    requestedEmployeeId.value !== loggedEmployeeId.value
  ) {
    $q.notify({
      type: "negative",
      message: "Unauthorized Access",
    });
    router.replace({ name: "route-dashboard" });
    return false;
  }

  return true;
};

const loginPeopleHubEmployee = async () => {
  if (!requestedEmployeeId.value) {
    router.replace({ name: "route-dashboard" });
    return false;
  }

  sessionStorage.setItem("hr_emp_id", requestedEmployeeId.value);

  if (loggedEmployeeId.value !== requestedEmployeeId.value) {
    const uac = await authStore.login(requestedEmployeeId.value);

    if (!uac) {
      router.replace({ name: "route-dashboard" });
      return false;
    }

    loggedEmployeeId.value = Number(SessionStorage.getItem("auth-store") || 0);
  }

  return true;
};

const loadPendingAssessments = async () => {
  loading.value = true;

  try {
    if (!(await loginPeopleHubEmployee()) || !validateAccess()) {
      return;
    }

    const data = await evaluationStore.getPendingAssessments(
      loggedEmployeeId.value,
      {
        forwardto: loggedEmployeeId.value,
        posted: 1,
        sort: "postdate_desc",
      }
    );

    rows.value = uniqueByHeaderId(
      sortByLatestPostDate(data).filter(isPostedAssessmentForEmployee)
    );
  } catch (error) {
    notifyError(error, "Unable to load pending evaluations.");
  } finally {
    loading.value = false;
  }
};

const openAssessment = (row) => {
  const headId = getHeaderId(row);

  if (!headId) {
    notifyError(null, "Please choose a valid evaluation.");
    return;
  }

  router.push({
    name: "hr-route-evaluation-monitoring-form-view",
    params: {
      id: headId,
    },
    query: {
      empid: loggedEmployeeId.value,
      from: "pending-assessments",
      view: "form",
    },
  });
};

onMounted(loadPendingAssessments);
</script>

<template>
  <PageWrapper>
    <h5 class="text-h5 text-weight-bolder">
      Pending Evaluations for Assessment
    </h5>

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="HeadID"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20, 50]"
      no-data-label="No evaluations found"
    >
      <template #top-right>
        <q-input
          v-model="filter"
          outlined
          dense
          debounce="300"
          placeholder="Search"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template #body-cell-action="props">
        <q-td :props="props">
          <q-btn
            color="primary"
            dense
            round
            icon="open_in_new"
            aria-label="Open assessment"
            @click="openAssessment(props.row)"
          >
            <q-tooltip>Open Assessment</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
