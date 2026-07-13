<script setup>
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useEvaluationMonitoringStore } from "src/stores/Tasks/EmployeeEvaluation/evaluation-monitoring-store";
import { columns } from "./constants/columns.js";

const rows = ref([]);
const selected = ref([]);
const filter = ref("");
const loading = ref(true);
const isLoading = ref(false);
const detailsDialog = ref(false);
const selectedItem = ref(null);
const rowVal = ref(null);

const $q = useQuasar();
const router = useRouter();
const evaluationMonitoringStore = useEvaluationMonitoringStore();
const emp_id = SessionStorage.getItem("auth-store");
const empid = router.currentRoute.value.params.empid;

const getDetails = async () => {
  loading.value = true;

  try {
    rows.value =
      await evaluationMonitoringStore.getDeleteRequestsForApproval(empid);
  } catch (error) {
    $q.notify({
      type: "negative",
      message:
        error?.response?.data?.message ||
        "Unable to load evaluation delete requests.",
    });
  } finally {
    loading.value = false;
  }
};

const action = async () => {
  isLoading.value = true;
  const approvalAction =
    rowVal.value.action === "disapprove" ? "Disapproved" : "Approved";

  const formData = {
    Data: rowVal.value.Data.map((row) => ({
      id: row.id,
      HeadID: row.HeadID,
      EmpID: row.EmpID,
      approver: row.forwarded_to,
      action: approvalAction,
    })),
    action: approvalAction,
    UserID: emp_id,
  };

  try {
    const response =
      await evaluationMonitoringStore.approveDeleteRequests(formData);

    $q.notify({
      type: "positive",
      message: response.data.message,
    });

    await getDetails();
    selected.value = [];
  } catch (error) {
    $q.notify({
      type: "negative",
      message:
        error?.response?.data?.message ||
        "Unable to process evaluation delete request.",
    });
  } finally {
    isLoading.value = false;
  }
};

const dialog = reactive({
  show: false,
  action,
  icon: "help",
  title: "Are you sure?",
  label: "Confirm",
});

const confirmAction = (val) => {
  const itemCount = val.Data.length;

  dialog.show = true;
  dialog.title =
    "Are you sure you want to " +
    val.action +
    (itemCount > 1 ? " these" : " this") +
    " evaluation delete request" +
    (itemCount > 1 ? "s?" : "?");
  rowVal.value = val;
};

const openDetailsDialog = (row) => {
  selectedItem.value = row;
  detailsDialog.value = true;
};

const closeDetailsDialog = () => {
  detailsDialog.value = false;
  selectedItem.value = null;
};

const handleRowClick = (event, row) => {
  if (event.target.closest(".q-checkbox, .q-btn")) return;

  openDetailsDialog(row);
};

const handleDetailsAction = (actionType) => {
  if (!selectedItem.value) return;

  confirmAction({ action: actionType, Data: [selectedItem.value] });
  closeDetailsDialog();
};

onMounted(async () => {
  await sessionStorage.setItem("hr_emp_id", empid);
  await getDetails();
});
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      v-model:selected="selected"
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[0]"
      selection="multiple"
      no-data-label="No Records Available."
      @row-click="handleRowClick"
    >
      <template #top>
        <q-btn
          v-if="selected.length > 0"
          dense
          color="primary"
          label="Approve"
          size="small"
          class="q-pa-sm q-mr-sm"
          icon="thumb_up"
          @click="confirmAction({ action: 'approve', Data: selected })"
        />
        <q-btn
          v-if="selected.length > 0"
          dense
          color="red"
          size="small"
          label="Disapprove"
          class="q-pa-sm"
          icon="thumb_down"
          @click="confirmAction({ action: 'disapprove', Data: selected })"
        />
        <q-space />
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

      <template v-if="selected.length === 0" #body-cell-action="props">
        <q-td :props="props">
          <q-btn
            dense
            round
            flat
            icon="thumb_up"
            color="primary"
            @click.stop="
              confirmAction({ action: 'approve', Data: [props.row] })
            "
          >
            <q-tooltip>Approve</q-tooltip>
          </q-btn>

          <q-btn
            dense
            round
            flat
            color="red"
            icon="thumb_down"
            @click.stop="
              confirmAction({ action: 'disapprove', Data: [props.row] })
            "
          >
            <q-tooltip>Disapprove</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="detailsDialog" @hide="closeDetailsDialog">
      <q-card style="width: 640px; max-width: 95vw">
        <q-card-section class="row items-center q-pb-sm">
          <div class="text-h6">Evaluation Delete Request</div>
          <q-space />
          <q-btn flat round dense icon="close" @click="closeDetailsDialog" />
        </q-card-section>

        <q-separator />

        <q-card-section class="q-gutter-y-md">
          <div class="detail-grid">
            <div>
              <span>Employee Name</span>
              <strong>{{ selectedItem?.employee_name || "-" }}</strong>
            </div>
            <div>
              <span>Evaluation Type</span>
              <strong>{{ selectedItem?.evaluation_type || "-" }}</strong>
            </div>
            <div>
              <span>Evaluation Period</span>
              <strong>{{ selectedItem?.evaluation_period || "-" }}</strong>
            </div>
            <div>
              <span>Request Date</span>
              <strong>{{ selectedItem?.date_requested || "-" }}</strong>
            </div>
            <div class="full-width">
              <span>Reason</span>
              <strong>{{ selectedItem?.reason || "-" }}</strong>
            </div>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md">
          <q-btn
            color="negative"
            label="Disapprove"
            icon="thumb_down"
            @click="handleDetailsAction('disapprove')"
          />
          <q-btn
            color="primary"
            label="Approve"
            icon="thumb_up"
            @click="handleDetailsAction('approve')"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>

<style scoped>
.detail-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.detail-grid div {
  display: grid;
  gap: 4px;
}

.detail-grid span {
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
}

.detail-grid strong {
  color: #111827;
  overflow-wrap: anywhere;
}

.detail-grid .full-width {
  grid-column: 1 / -1;
}

@media (max-width: 599px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
