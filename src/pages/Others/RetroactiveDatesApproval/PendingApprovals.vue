<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns.js";
import { computed, onMounted, ref, reactive } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useRetroactiveStore } from "src/stores/Libraries/RetroactiveDates/retro-store.js";

const rows = ref([]);
const selected = ref([]);
const $q = useQuasar();
const router = useRouter();
const loading = ref(true);
const isLoading = ref(false);
const filter = ref("");
const detailsDialog = ref(false);
const selectedItem = ref(null);
const retroActiveStore = useRetroactiveStore();
const emp_id = SessionStorage.getItem("auth-store");
const row_val = ref();
const empid = router.currentRoute.value.params.empid;

const getDetails = async () => {
  loading.value = true;
  const response = await retroActiveStore.getForApproval(empid);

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
      id: row.id,
      action: action.value,
      approver: row.forwarded_to,
    })),
    action: action.value,
    UserID: emp_id,
  };

  try {
    const response = await retroActiveStore.approveRetroactiveDate(formData);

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
    "  request" +
    (itemCount > 1 ? "s?" : "?");
  row_val.value = val;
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
      row-key="id"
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

table {
  width: 100%;
  max-width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}

th,
td {
  white-space: normal !important;
  overflow-wrap: anywhere;
  word-break: break-word;
  vertical-align: top;
}

/* No. column */
th:first-child,
td:first-child {
  width: 60px;
  text-align: center;
}

/* Particulars column */
th:nth-child(2),
td:nth-child(2) {
  width: auto;
  text-align: left;
}
</style>
