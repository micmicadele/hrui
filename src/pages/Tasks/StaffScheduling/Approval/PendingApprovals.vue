<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns.js";
import { onMounted, ref, reactive } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useStaffSchedStore } from "src/stores/Tasks/StaffScheduling/staff-scheduling-store";
import ViewSchedDialog from "./components/ViewSchedDialog.vue";

const rows = ref([]);
const selected = ref([]);
const $q = useQuasar();
const router = useRouter();
const loading = ref(true);
const isLoading = ref(false);
const filter = ref("");
const staffSchedStore = useStaffSchedStore();
const emp_id = SessionStorage.getItem("auth-store");
const row_val = ref();
const empid = router.currentRoute.value.params.empid;
const type = router.currentRoute.value.params.type;

const getDetails = async () => {
  return await staffSchedStore.getForApproval(empid);
};

const action = async () => {
  isLoading.value = true;
  let action = "Approved";

  if (row_val.value.action == "disapprove") {
    action = "Disapproved";
  }

  const formData = {
    Data: row_val.value.Data.map((row) => ({
      ...row,
      action: action,
    })),
    action: action,
  };

  try {
    const response = await staffSchedStore.approveSched(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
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

const view_sched_dialog = reactive({
  show: false,
  data: [],
  icon: "info",
  title: "Schedules",
  label: "Ok",
});

const confirmAction = (val) => {
  dialog.show = true;
  dialog.title =
    "Are you sure you want to " +
    val.action +
    (selected.value.length > 1 ? " these" : " this") +
    " staff schedule" +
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
      :columns="columns"
      row-key="id"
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
      <template v-slot:body-cell-view="props">
        <q-td :props="props">
          <q-btn
            dense
            round
            flat
            icon="visibility"
            color="primary"
            @click="
              () => {
                view_sched_dialog.show = true;
                view_sched_dialog.data = props.row;
              }
            "
          >
            <q-tooltip>View Schedules</q-tooltip>
          </q-btn></q-td
        ></template
      >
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
    <ViewSchedDialog :dialog="view_sched_dialog" />
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
