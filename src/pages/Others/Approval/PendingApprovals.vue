<script setup>
import EnrollmentComparison from "src/pages/Tasks/CFD/EnrollmentComparison.vue";
import { normalizeEnrollment } from "src/pages/Tasks/CFD/enrollment-data";
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns.js";
import { enrollmentColumns } from "./constants/enrollment-columns.js";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import { computed, onMounted, ref, reactive } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";

const review = ref(null);
const reviewLoading = ref(false);
const viewRequest = async (row) => {
  reviewLoading.value = true;
  try {
    const record = await cfdStore.getEnrollment(getRowId(row));
    review.value = { ...record, proposed: normalizeEnrollment(record) };
  } catch (error) {
    $q.notify({ type: "negative", message: "Unable to load request details." });
  } finally {
    reviewLoading.value = false;
  }
};
const rows = ref([]);
const selected = ref([]);
const $q = useQuasar();
const router = useRouter();
const loading = ref(true);
const isLoading = ref(false);
const filter = ref("");
const cfdStore = useCFDStore();
const emp_id = SessionStorage.getItem("auth-store");
const row_val = ref();
const empid = router.currentRoute.value.params.empid;
const type = router.currentRoute.value.params.type;
const isEnrollment = computed(() => +type === 19);
const tableColumns = computed(() =>
  isEnrollment.value ? enrollmentColumns : columns
);

const getRowId = (row) =>
  row.id ?? row.ID ?? row.enrollment_id ?? row.EnrollmentID ?? row.enrollmentId;

const getRowApprover = (row) =>
  row.approved ?? row.ApproverID ?? row.approver ?? row.Approver ?? empid;

const getDetails = async () => {
  if (isEnrollment.value) {
    const details = await cfdStore.getEnrollmentForApproval(empid);

    return details.map((row, index) => ({
      ...row,
      approvalRowKey: getRowId(row) ?? `enrollment-${index}`,
    }));
  }

  return await cfdStore.getForApproval(empid);
};

const action = async () => {
  isLoading.value = true;
  const action = ref("Approved");

  if (row_val.value.action == "disapprove") {
    action.value = "Disapproved";
  }

  const formData = {
    UserID: emp_id || empid,
    Data: row_val.value.Data.map((row) => ({
      id: getRowId(row),
      action: action.value,
      approver: getRowApprover(row),
    })),
    action: action.value,
  };

  if (formData.Data.some((row) => !row.id)) {
    $q.notify({
      type: "negative",
      message: "Unable to process approval. Missing request id.",
    });
    isLoading.value = false;
    return;
  }

  try {
    const response = isEnrollment.value
      ? await cfdStore.approveEnrollment(formData)
      : await cfdStore.approveCFD(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
    selected.value = [];
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error.response?.data?.message ??
        error.response?.data?.error ??
        "Unable to process approval."
      }`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: action,
  icon: "help",
  title: "Are you sure?",
  label: "Confirm",
});

const confirmAction = (val) => {
  dialog.show = true;
  dialog.title =
    "Are you sure you want to " +
    val.action +
    " " +
    (selected.value.length > 1 ? "these" : "this") +
    (isEnrollment.value ? " enrollment request" : " dismemberment request") +
    (selected.value.length > 1 ? "s?" : "?");
  row_val.value = val;
};

onMounted(async () => {
  await sessionStorage.setItem("hr_emp_id", empid);
  rows.value = await getDetails();
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table :dense="$q.screen.lt.md" :rows="rows" :columns="tableColumns" :row-key="isEnrollment ? 'approvalRowKey' : 'id'" :filter="filter" :loading="loading"
      :rows-per-page-options="[0]" selection="multiple" v-model:selected="selected"
      no-data-label="No Records Available.">
      <template v-slot:top>
        <q-btn dense color="primary" label="Approve" v-if="selected.length > 0" size="small" class="q-pa-sm q-mr-sm"
          icon="thumb_up" @click="confirmAction({ action: 'approve', Data: selected })" />
        <q-btn dense color="red" size="small" label="Disapprove" class="q-pa-sm" v-if="selected.length > 0"
          icon="thumb_down" @click="confirmAction({ action: 'disapprove', Data: selected })" />
        <q-space />
        <q-input borderless dense debounce="300" v-model="filter" placeholder="Search">
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-action="props" v-if="selected.length === 0">
        <q-td :props="props">
          <q-btn v-if="isEnrollment" dense round flat icon="visibility" color="primary" :loading="reviewLoading" @click="viewRequest(props.row)">
            <q-tooltip>Review addresses and photos</q-tooltip>
          </q-btn>
          <q-btn dense round flat icon="thumb_up" color="primary"
            @click="confirmAction({ action: 'approve', Data: [props.row] })">
            <q-tooltip>Approve</q-tooltip>
          </q-btn>

          <q-btn dense round flat color="red" icon="thumb_down"
            @click="confirmAction({ action: 'disapprove', Data: [props.row] })">
            <q-tooltip>Disapprove</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <q-dialog :model-value="!!review" @update:model-value="review = null" :maximized="$q.screen.lt.md">
      <q-card v-if="review" class="approval-review-dialog">
        <q-toolbar class="approval-review-toolbar">
          <q-icon name="fact_check" color="primary" size="26px" class="q-mr-md" />
          <div class="text-subtitle1 text-weight-bold">{{ review.request_type === 'update' ? 'Address / Home Photos Update' : 'Enrollment Review' }}</div>
          <q-space /><q-btn flat round icon="close" aria-label="Close review" v-close-popup />
        </q-toolbar>
        <div class="approval-review-content">
          <EnrollmentComparison :compare="review.request_type === 'update'" :current="review.previous_details" :proposed="review.proposed" />
        </div>
        <q-card-actions align="right" class="approval-review-footer"><q-btn flat color="primary" no-caps label="Close review" v-close-popup /></q-card-actions>
      </q-card>
    </q-dialog>
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>

<style scoped>
.approval-review-dialog { width: 1240px; max-width: 96vw; height: 92vh; display: flex; flex-direction: column; border-radius: 14px; }
.approval-review-toolbar { flex-shrink: 0; padding: 16px 24px; border-bottom: 1px solid #e1e7ee; }
.approval-review-content { flex: 1; min-height: 0; overflow-y: auto; background: #f5f7fa; }
.approval-review-footer { flex-shrink: 0; padding: 10px 24px; border-top: 1px solid #e1e7ee; }
@media (max-width: 1023px) {
  .approval-review-dialog { max-width: 100vw; border-radius: 0; }
  .approval-review-toolbar { padding: 12px; }
}
</style>
