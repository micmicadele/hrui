<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns.js";
import { computed, onMounted, ref, reactive } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useLeaveLedgerStore } from "src/stores/Reports/LeaveLedger/leave-ledger-store.js";

const rows = ref([]);
const selected = ref([]);
const $q = useQuasar();
const router = useRouter();
const loading = ref(true);
const isLoading = ref(false);
const filter = ref("");
const detailsDialog = ref(false);
const selectedItem = ref(null);
const leaveLedgerStore = useLeaveLedgerStore();
const emp_id = SessionStorage.getItem("auth-store");
const row_val = ref();
const empid = router.currentRoute.value.params.empid;

const comparisonFields = [
  { label: "VL Earned", key: "vlearned" },
  { label: "SL Earned", key: "slearned" },
  { label: "VL Used", key: "vlused" },
  { label: "SL Used", key: "slused" },
  { label: "VL Balance", key: "vlbalance" },
  { label: "SL Balance", key: "slbalance" },
];

const getSafeValue = (data, key) => {
  const value = Number(data?.[key] ?? 0);
  return Number.isFinite(value) ? value : 0;
};

const comparisonRows = computed(() =>
  comparisonFields.map((field) => {
    const beforeValue = getSafeValue(selectedItem.value?.before, field.key);
    const afterValue = getSafeValue(selectedItem.value?.after, field.key);

    return {
      ...field,
      before: beforeValue,
      after: afterValue,
      changed: beforeValue !== afterValue,
    };
  })
);

const getDetails = async () => {
  loading.value = true;
  const response = await leaveLedgerStore.getForApproval(empid);

  rows.value = response;
  loading.value = false;
  return;
};

const action = async () => {
  isLoading.value = true;
  const action = ref("Approved");

  if (row_val.value.action == "disapprove") {
    action.value = "Disapproved";
  }

  const formData = {
    Data: row_val.value.Data.map((row) => ({
      id: row.RecordNo,
      action: action.value,
      EmpID: row.empid,
      approver: row.forwarded_to,
    })),
    action: action.value,
    UserID: emp_id,
  };

  try {
    const response = await leaveLedgerStore.approveLeaveEdit(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    await getDetails();
    selected.value = [];
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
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
  const itemCount = val.Data.length;

  dialog.show = true;
  dialog.title =
    "Are you sure you want to " +
    val.action +
    (itemCount > 1 ? " these" : " this") +
    "  leave credit modification" +
    (itemCount > 1 ? "s?" : "?");
  row_val.value = val;
};

const openDetailsDialog = (row) => {
  selectedItem.value = row;
  detailsDialog.value = true;
};

const handleRowClick = (event, row) => {
  if (event.target.closest(".q-checkbox, .q-btn")) return;

  openDetailsDialog(row);
};

const closeDetailsDialog = () => {
  detailsDialog.value = false;
  selectedItem.value = null;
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
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="RecordNo"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[0]"
      selection="multiple"
      v-model:selected="selected"
      no-data-label="No Records Available."
      @row-click="handleRowClick"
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

      <template v-slot:body-cell-details="props">
        <q-td :props="props">
          <q-btn
            dense
            flat
            icon="visibility"
            color="primary"
            label="View"
            @click.stop="openDetailsDialog(props.row)"
          />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props" v-if="selected.length === 0">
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
      <q-card style="width: 720px; max-width: 95vw">
        <q-card-section class="row items-center q-pb-sm">
          <div class="text-h6">Leave Credit Details</div>
          <q-space />
          <q-btn flat round dense icon="close" @click="closeDetailsDialog" />
        </q-card-section>

        <q-separator />

        <q-card-section class="q-gutter-y-sm">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <div class="text-caption text-grey-7">Employee Name</div>
              <div class="text-body1 text-weight-medium">
                {{ selectedItem?.Wname || "-" }}
              </div>
            </div>
            <div class="col-12 col-sm-6">
              <div class="text-caption text-grey-7">Employee ID</div>
              <div class="text-body1 text-weight-medium">
                {{ selectedItem?.empid || "-" }}
              </div>
            </div>
            <div class="col-12">
              <div class="text-caption text-grey-7">Comments</div>
              <div class="text-body1">
                {{ selectedItem?.comments || "-" }}
              </div>
            </div>
          </div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-markup-table
            flat
            bordered
            separator="cell"
            class="leave-edit-table"
          >
            <thead>
              <tr>
                <th class="text-left">Field</th>
                <th class="text-right">Before</th>
                <th class="text-right">After</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="comparisonRow in comparisonRows"
                :key="comparisonRow.key"
              >
                <td class="text-left text-weight-medium">
                  {{ comparisonRow.label }}
                </td>
                <td class="text-right">
                  <span
                    :class="{ 'changed-value': comparisonRow.changed }"
                    class="value-pill"
                  >
                    {{ comparisonRow.before }}
                  </span>
                </td>
                <td class="text-right">
                  <span
                    :class="{ 'changed-value': comparisonRow.changed }"
                    class="value-pill"
                  >
                    {{ comparisonRow.after }}
                  </span>
                </td>
              </tr>
            </tbody>
          </q-markup-table>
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
.leave-edit-table th {
  background: #f5f7fa;
  font-weight: 600;
}

.value-pill {
  display: inline-block;
  min-width: 72px;
  padding: 4px 10px;
  border-radius: 4px;
}

.changed-value {
  background: #e8f1ff;
  color: #0b57d0;
  font-weight: 600;
}
</style>
