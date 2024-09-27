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
import { eventsFn, getDate, getEventDetails } from "./constants/hooks";
import moment from "moment";
import CardContainer from "src/components/CardContainer.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import LeaveDetailsDialog from "src/components/CustomDialogs/LeaveDetailsDialog.vue";

const $q = useQuasar();
const link = redirect();
const rows = reactive({ data: [] });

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
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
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
    rows.data = await getDetails();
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
    rows.data = await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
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
      const ee_res = await schedLeaveStore.getEmployeeDetails(emp_id);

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
      rows.data = await getDetails();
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
      const sample = "http://172.28.1.2/photo/" + empid + type;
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
  await fetchSched();

  await returnImage();
});
</script>

<template>
  <PageWrapper>
    <div class="flex">
      <PageTitle />
    </div>
    <CardContainer>
      <div class="row">
        <div class="col-12 q-pa-md">
          <q-expansion-item
            v-model="leaveSchedules.show"
            icon="flight"
            label="Scheduled Leave"
            caption="Leave Tracker: Keep an eye on who's out and when."
          >
            <q-card>
              <q-card-section>
                <q-splitter class="row" v-model="leaveSchedules.splitterModel">
                  <template v-slot:before>
                    <div class="col-12 row q-pa-md">
                      <q-date
                        class="col-12 q-pa-sm"
                        v-model="leaveSchedules.date"
                        :events="
                          (date) => eventsFn(leaveSchedules.events, date)
                        "
                        event-color="red"
                      />
                    </div>
                  </template>

                  <template v-slot:after>
                    <q-tab-panels
                      class="col-xs-12 col-md-6"
                      v-model="leaveSchedules.date"
                      animated
                      transition-prev="jump-up"
                      transition-next="jump-up"
                    >
                      <q-tab-panel
                        class="col-xs-12"
                        v-for="(ee_deets, index) in leaveSchedules.events"
                        :key="index"
                        :name="ee_deets.date"
                      >
                        <div class="text-h4 q-mb-md">
                          <b style="font-size: x-large">
                            Employees with Scheduled Leave
                          </b>
                          <p
                            style="
                              font-size: medium;
                              font-style: italic;
                              font-weight: bold;
                              font-family: 'Courier New', Courier, monospace;
                            "
                          >
                            ({{ makeDateReadable(leaveSchedules.date) }})
                          </p>
                          <q-list bordered>
                            <q-item
                              clickable
                              @click="
                                openLeaveDetails({
                                  ...ee_involved,
                                  src: leaveSchedules.imageURLS[
                                    ee_involved.EmpID
                                  ],
                                })
                              "
                              v-ripple
                              v-for="(ee_involved, index) in ee_deets.ee"
                              :key="index"
                            >
                              <q-item-section avatar>
                                <q-avatar rounded>
                                  <img
                                    :src="
                                      leaveSchedules.imageURLS[
                                        ee_involved.EmpID
                                      ]
                                    "
                                  />
                                </q-avatar>
                              </q-item-section>
                              <q-item-section
                                style="
                                  font-size: small;
                                  font-style: italic;
                                  font-weight: bold;
                                  font-family: 'Courier New', Courier, monospace;
                                "
                              >
                                {{ ee_involved.Name }}</q-item-section
                              >
                            </q-item>
                          </q-list>
                        </div>
                      </q-tab-panel>
                    </q-tab-panels>
                  </template>
                </q-splitter>
              </q-card-section>
            </q-card>
          </q-expansion-item>
        </div>
      </div>
    </CardContainer>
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
        <q-btn-dropdown
          class="col-xs-12 col-md-2"
          color="primary"
          label="Schedule"
        >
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
    <LeaveDetailsDialog :dialog="leave_details_dialog" />
    <FormDialog :dialog="dialog" />
    <SchedLeaveEdit :dialog="editProp" :rows="rows" />
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
