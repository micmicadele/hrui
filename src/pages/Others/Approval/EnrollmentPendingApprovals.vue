<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { enrollmentColumns } from "./constants/enrollment-columns.js";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import { onMounted, ref, reactive } from "vue";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const selected = ref([]);
const $q = useQuasar();
const router = useRouter();
const loading = ref(true);
const isLoading = ref(false);
const filter = ref("");
const cfdStore = useCFDStore();
const row_val = ref();
const empid = router.currentRoute.value.params.empid;

const getDetails = async () => {
  const details = await cfdStore.getEnrollmentForApproval(empid);

  return details.map((row, index) => ({
    ...row,
    approvalRowKey: getRowId(row) ?? `enrollment-${index}`,
  }));
};

const getRowId = (row) =>
  row.id ?? row.ID ?? row.enrollment_id ?? row.EnrollmentID ?? row.enrollmentId;
const getRowApprover = (row) =>
  row.approved ?? row.ApproverID ?? row.approver ?? row.Approver ?? empid;

const getApprovalAction = () =>
  row_val.value?.action === "disapprove" ? "Disapproved" : "Approved";

const buildApprovalPayload = () => {
  if (!row_val.value?.Data?.length) {
    return null;
  }

  const approvalAction = getApprovalAction();
  const payloadRows = row_val.value.Data.map((row) => ({
    id: getRowId(row),
    action: approvalAction,
    approver: getRowApprover(row),
  }));

  return {
    Data: payloadRows,
    action: approvalAction,
  };
};

const submitApproval = async () => {
  const formData = buildApprovalPayload();

  if (!formData) {
    $q.notify({
      type: "negative",
      message: "Unable to process enrollment approval. No selected request.",
    });
    return;
  }

  if (formData.Data.some((row) => !row.id)) {
    $q.notify({
      type: "negative",
      message: "Unable to process enrollment approval. Missing request id.",
    });
    return;
  }

  isLoading.value = true;

  try {
    const response = await cfdStore.approveEnrollment(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
    selected.value = [];
    dialog.show = false;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error.response?.data?.message ??
        error.response?.data?.error ??
        "Unable to process enrollment approval."
      }`,
    });
  } finally {
    isLoading.value = false;
  }
};

const dialog = reactive({
  show: false,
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
    " enrollment request" +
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
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="enrollmentColumns"
      row-key="approvalRowKey"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[0]"
      selection="multiple"
      v-model:selected="selected"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          dense
          color="primary"
          label="Approve"
          v-if="selected.length > 0"
          size="small"
          class="q-pa-sm q-mr-sm"
          icon="thumb_up"
          @click="confirmAction({ action: 'approve', Data: selected })"
        />
        <q-btn
          dense
          color="red"
          size="small"
          label="Disapprove"
          class="q-pa-sm"
          v-if="selected.length > 0"
          icon="thumb_down"
          @click="confirmAction({ action: 'disapprove', Data: selected })"
        />
        <q-space />
        <q-input
          borderless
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

      <template v-slot:body-cell-action="props" v-if="selected.length === 0">
        <q-td :props="props">
          <q-btn
            dense
            round
            flat
            icon="thumb_up"
            color="primary"
            @click="confirmAction({ action: 'approve', Data: [props.row] })"
          >
            <q-tooltip>Approve</q-tooltip>
          </q-btn>

          <q-btn
            dense
            round
            flat
            color="red"
            icon="thumb_down"
            @click="confirmAction({ action: 'disapprove', Data: [props.row] })"
          >
            <q-tooltip>Disapprove</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <q-dialog v-model="dialog.show" persistent>
      <q-card>
        <q-card-section class="row items-center">
          <q-avatar :icon="dialog.icon" color="primary" text-color="white" />
          <span class="q-ml-sm">{{ dialog.title }}</span>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn dense flat label="No" color="red" v-close-popup />
          <q-btn
            dense
            flat
            label="Yes"
            color="primary"
            :loading="isLoading"
            @click="submitApproval"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
