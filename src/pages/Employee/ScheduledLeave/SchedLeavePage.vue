<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import placeholder from "src/assets/placeholder.png";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { useScheduledLeaveStore } from "src/stores/Employee/ScheduledLeave/sched-leave-store";
import { columns } from "./constants/columns";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import SchedLeaveEdit from "./SchedLeaveEdit.vue";
import { getDate } from "./constants/hooks";
import moment from "moment";
import LoadingComponent from "src/components/LoadingComponent.vue";
import LeaveDetailsDialog from "src/components/CustomDialogs/LeaveDetailsDialog.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import ScheduledLeaveTracker from "./components/ScheduledLeaveTracker.vue";
import ScheduledLeaveToolbar from "./components/ScheduledLeaveToolbar.vue";

const $q = useQuasar();
const link = redirect();
const rows = reactive({ data: [] });
const dump_val = ref([]);

const tab = ref("");

const leaveSchedules = reactive({
  show: false,
  date: moment().format("YYYY/MM/DD"),
  splitterModel: 50,
  events: [],
  imageURLS: [],
  is_manager: true,
});

const loading = ref(true);
const filter = ref("");
const row_id = ref(null);
const emp_id = SessionStorage.getItem("auth-store");
const curr_year = new Date().getFullYear();
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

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

const fetchSched = async () => {
  loading.value = true;
  try {
    const response = await schedLeaveStore.fetchScheduledLeave(
      details.EmpID,
      details.nyear
    );

    leaveSchedules.events = response.data;
  } catch (error) {
    notifyError(error);
  }
  loading.value = false;
};

const printSchedule = async () => {
  loading.value = true;

  try {
    const response = await schedLeaveStore.printScheduledLeave(
      details.EmpID,
      details.nyear
    );
    openBlobUrl(
      response,
      `Scheduled_Leave_${details.EmpID}_year_${details.nyear}`
    );
  } catch (error) {
    notifyError(error);
  }

  loading.value = false;
};

const deleteRow = async () => {
  loading.value = true;

  try {
    const response = await schedLeaveStore.deleteScheduledLeave(row_id.value);
    notifySuccess(response.data.message);
    rows.data = await getDetails();
  } catch (error) {
    notifyError(error);
  }

  loading.value = false;
};

const editProp = reactive({
  show: false,
  data: {
    id: null,
    schedule: [],
    nyear: curr_year,
    empID: emp_id,
    rest_days: "",
    DateHired: "",
    year_in_service: 0,
    minDate: getDate(curr_year, "min"),
    maxDate: getDate(curr_year, "max"),
    dates_with_events: [],
  },
  icon: "save",
  title: "Are you sure you want to re-schedule this leave?",
  label: "Save",
});

const editRow = async () => {
  loading.value = true;

  try {
    const response = await schedLeaveStore.getScheduledLeave(row_id.value);

    const { data: sched_details } = response;

    if (sched_details) {
      const ee_res = await schedLeaveStore.getEmployeeDetails(
        emp_id,
        details.nyear
      );

      const { data: ee_details } = ee_res;

      Object.assign(editProp.data, ee_details);

      if (+ee_details.year_in_service < 1) {
        let dateYear = moment(ee_details.DateHired).add(1, "Y");
        data.minDate = moment(dateYear).format("YYYY/MM/DD");
      }
      //open model for rescheduling
      editProp.data.schedule = [sched_details];
      editProp.data.id = row_id.value;
      editProp.show = true;
    }
  } catch (error) {
    notifyError(error);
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

const leave_details_dialog = reactive({
  show: false,
  data: {},
  title: "Leave Details",
});

const openLeaveDetails = (dt) => {
  leave_details_dialog.show = true;
  leave_details_dialog.data = dt;
};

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
      rows.data = await getDetails();
    }
  }
);

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.data = dump_val.value;
    if (newVal != "") {
      rows.data = rows.data.filter((rr) => rr.isRescheduled == newVal);
    } else {
      rows.data = dump_val.value;
    }
  }
);

const getImage = (empid) => {
  return new Promise((resolve, reject) => {
    const filetype = [".png", ".jpg", ".jpeg"];
    let foundUrl = false;

    const checkNextImage = (index) => {
      if (index >= filetype.length || foundUrl) {
        // If foundUrl is true or we've checked all file types, resolve with the result
        if (foundUrl) {
          resolve(img_val);
        } else {
          reject("Image not found");
        }
        return;
      }

      const type = filetype[index];
      const sample = "http://10.128.0.177:9000/photo/" + empid + type;
      const img = new Image();
      img.src = sample;

      img.onload = function () {
        foundUrl = true;
        resolve(sample);
      };

      img.onerror = function () {
        checkNextImage(index + 1); // Check the next file type
      };
    };

    // Start checking images
    checkNextImage(0);
  });
};

const returnImage = async () => {
  for (let i = 0; i < leaveSchedules.events.length; i++) {
    for (let j = 0; j < leaveSchedules.events[i].ee.length > 0; j++) {
      try {
        const url = await getImage(leaveSchedules.events[i].ee[j].EmpID);

        leaveSchedules.imageURLS[leaveSchedules.events[i].ee[j].EmpID] = url;
      } catch (error) {
        leaveSchedules.imageURLS[leaveSchedules.events[i].ee[j].EmpID] =
          placeholder;
      }
    }
  }
};

onMounted(async () => {
  rows.data = await getDetails();
  dump_val.value = await rows.data;

  await fetchSched();

  await returnImage();
});
</script>

<template>
  <PageWrapper>
    <div class="flex">
      <PageTitle />
    </div>
    <ScheduledLeaveTracker
      v-model:show="leaveSchedules.show"
      v-model:date="leaveSchedules.date"
      v-model:splitter-model="leaveSchedules.splitterModel"
      :events="leaveSchedules.events"
      :image-urls="leaveSchedules.imageURLS"
      @view-details="openLeaveDetails"
    />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows.data"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <ScheduledLeaveToolbar
          v-model:tab="tab"
          v-model:year="details.nyear"
          v-model:filter="filter"
          @print="clickAction(null, 'print-all')"
        />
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
          <!-- <q-btn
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
          </q-btn> -->
        </q-td>
      </template>
    </q-table>
    <LeaveDetailsDialog :dialog="leave_details_dialog" />
    <FormDialog :dialog="dialog" />
    <SchedLeaveEdit :dialog="editProp" :rows="rows" />
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
