<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { useScheduledLeaveStore } from "src/stores/Employee/ScheduledLeave/sched-leave-store";
import { columns } from "./constants/columns";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";

const $q = useQuasar();
const link = redirect();
const rows = ref([]);
const loading = ref(true);
const filter = ref("");
const row_id = ref(null);

const details = reactive({
  EmpID: SessionStorage.getItem("auth-store"),
  nyear: new Date().getFullYear(),
});

const schedLeaveStore = useScheduledLeaveStore();

const getDetails = async () => {
  loading.value = true;
  const data = await schedLeaveStore.getAllScheduledLeaves(
    details.EmpID,
    details.nyear
  );

  loading.value = false;

  return data;
};

const printSchedule = async () => {
  loading.value = true;

  try {
    const response = await schedLeaveStore.printScheduledLeave(
      details.EmpID,
      details.nyear
    );

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        `Scheduled_Leave_${details.EmpID}_year_${details.nyear}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const finalizeSchedule = async () => {
  loading.value = true;

  const formData = {
    empID: details.EmpID,
    nyear: details.nyear,
  };

  try {
    const response = await schedLeaveStore.postScheduledLeave(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
    rows.value = await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const deleteRow = async () => {
  loading.value = true;

  try {
    const response = await schedLeaveStore.deleteScheduledLeave(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
    rows.value = await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const editRow = async () => {
  loading.value = true;

  try {
    const response = await schedLeaveStore.getScheduledLeave(row_id.value);
    console.log(response);

    //open model for rescheduling
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const dialog = reactive({
  show: false,
  action: printSchedule,
  icon: "print",
  title: "Are you sure you want to print all scheduled leave?",
  label: "Go",
});

const clickAction = (uid, type) => {
  dialog.show = true;
  row_id.value = uid;

  switch (type) {
    case "delete":
      dialog.icon = type;
      dialog.title = "Are you sure you want to delete this record?";
      dialog.action = deleteRow;
      break;
    case "edit":
      dialog.icon = type;
      dialog.title = "Are you sure you want to edit this record?";
      dialog.action = editRow;
      break;
    case "finalize-schedule":
      dialog.icon = "arrow_forward";
      dialog.title =
        "Are you sure you want to finalize all your scheduled leave?";
      dialog.action = finalizeSchedule;
      break;
    case "print-all":
      dialog.title = "Are you sure you want to print all scheduled leave?";
      dialog.action = printSchedule;
      break;
  }
};

// for year filter
watch(
  () => details.nyear,
  async (newVal, oldVal) => {
    if (newVal != "") {
      rows.value = await getDetails();
    }
  }
);

onMounted(async () => {
  rows.value = await getDetails();
});
</script>

<template>
  <PageWrapper>
    <div class="flex">
      <PageTitle />
    </div>
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn-dropdown color="primary" label="Schedule">
          <q-list>
            <q-item clickable v-close-popup @click="link.add_page()">
              <q-item-section avatar>
                <q-avatar icon="add" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>New </q-item-label>
              </q-item-section>
            </q-item>

            <q-item
              clickable
              v-close-popup
              @click="clickAction(null, 'print-all')"
            >
              <q-item-section avatar>
                <q-avatar icon="print" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Print </q-item-label>
              </q-item-section>
            </q-item>

            <q-item
              clickable
              v-close-popup
              @click="clickAction(null, 'finalize-schedule')"
            >
              <q-item-section avatar>
                <q-avatar icon="handshake" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Finalize </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
        <q-space />
        <q-select
          outlined
          dense
          class="col-xs-12 col-md-2 q-pa-sm"
          :options="[
            { label: +details.nyear - 2, value: +details.nyear - 2 },
            { label: +details.nyear - 1, value: +details.nyear - 1 },
            { label: +details.nyear, value: +details.nyear },
            { label: +details.nyear + 1, value: +details.nyear + 1 },
            { label: +details.nyear + 2, value: +details.nyear + 2 },
          ]"
          label="Year"
          v-model="details.nyear"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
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
      <template v-slot:body-cell-isRescheduled="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.isRescheduled" />
        </q-td>
      </template>
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="clickAction(props.row.id, 'edit')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Re - Schedule
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="clickAction(props.row.id, 'delete')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete Schedule
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>
