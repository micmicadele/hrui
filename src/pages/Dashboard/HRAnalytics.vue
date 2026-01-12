<script setup>
import { useScheduledLeaveStore } from "src/stores/Employee/ScheduledLeave/sched-leave-store";
import { useAnalyticsStore } from "src/stores/Dashboard/hr-analytics-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { checkMonthName, retention } from "./constants/columns";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import CardContainer from "src/components/CardContainer.vue";
import placeholder from "src/assets/placeholder.png";
import { onMounted, reactive, ref } from "vue";
import { eventsFn } from "./constants/hooks";
import { SessionStorage, useQuasar } from "quasar";
import moment from "moment";

import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

// Register the components globally for Chart.js
Chart.register(
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const $q = useQuasar();
const schedLeaveStore = useScheduledLeaveStore();
const analyticsStore = useAnalyticsStore();
const loading = ref(false);
const empid = SessionStorage.getItem("auth-store");

const details = reactive({
  year: new Date().getFullYear(),
  totalEmployees: { Monthly: "00", Semi: "00" },
  latestEmployee: null,
  retention: null,
  retentionFrequency: [],
  retentionRate: 0,
  turnoverRate: 0,
});

const leaveSchedules = reactive({
  show: true,
  date: moment().format("YYYY/MM/DD"),
  splitterModel: 50,
  events: [],
  imageURLS: [],
  is_manager: true,
});

const fetchSched = async () => {
  try {
    const response = await schedLeaveStore.fetchScheduledLeave(
      empid,
      details.year
    );

    leaveSchedules.events = response.data;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
};

const getDetails = async () => {
  try {
    const basic_info = await analyticsStore.getHRAnalytics(details.year);
    const retention_info = await analyticsStore.getRetentionRate(details.year);

    details.totalEmployees = basic_info?.data.totalEmployees;
    details.latestEmployee = basic_info?.data?.latestEmployee;

    details.retention = retention_info?.data?.retention_details;
    details.retentionFrequency = retention_info?.data?.resignation_frequency;

    setDataToLineGraph(details.retentionFrequency);
    //get retention
    details.retentionRate =
      (details?.retention?.hired_employees /
        details?.retention?.resigned_employees) *
      100;

    details.retentionRate = details?.retentionRate.toFixed(2);
    details.turnoverRate = (100 - details?.retentionRate).toFixed(2);
  } catch (error) {
    console.log(error);
  }
};

const setDataToLineGraph = (rawData) => {
  new Chart(document.getElementById("retentionLine"), {
    type: "line",
    data: {
      labels: rawData.map((row) => checkMonthName(row.month)),
      datasets: [
        {
          label: "Resignations per month",
          data: rawData.map((row) => row.total_resigned),
          borderColor: "rgb(75, 192, 192)",
          tension: 0.1,
        },
      ],
    },
  });
};

onMounted(async () => {
  loading.value = true;
  await fetchSched();
  await getDetails();

  loading.value = false;
});
</script>
<template>
  <CardContainer>
    <div class="row q-gutter-md">
      <table class="col-12 q-px-md">
        <tr>
          <td align="center">
            <table>
              <tr>
                <th colspan="2" align="center">
                  <q-chip
                    square
                    size="20px"
                    color="primary"
                    text-color="white"
                    icon="groups_2"
                  >
                    Total Active Employees
                  </q-chip>
                </th>
              </tr>
              <tr>
                <th class="q-pa-sm" align="center">
                  <q-chip dense size="18px">
                    <q-avatar color="green" text-color="white">{{
                      details.totalEmployees?.Monthly ?? "00"
                    }}</q-avatar>
                    Monthly
                  </q-chip>
                </th>
                <th class="q-pa-sm" align="center">
                  <q-chip dense size="18px">
                    <q-avatar color="amber" text-color="black">{{
                      details.totalEmployees?.Semi ?? "00"
                    }}</q-avatar>
                    Semi
                  </q-chip>
                </th>
              </tr>
            </table>
          </td>
          <td align="center">
            <table>
              <tr align="center">
                <th colspan="2">
                  <q-chip
                    square
                    size="20px"
                    color="primary"
                    text-color="white"
                    icon="group_add"
                  >
                    Newest Employee
                  </q-chip>
                </th>
              </tr>
              <tr>
                <th colspan="2" class="q-pa-sm" align="center">
                  <q-chip square size="18px">
                    <q-avatar>
                      <img
                        :src="`${
                          details.latestEmployee?.img_src ?? placeholder
                        }`"
                      />
                    </q-avatar>
                    {{ details.latestEmployee?.employeeName ?? "" }}
                  </q-chip>
                </th>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>

    <div class="row">
      <table class="col-12 q-px-md" width="100%">
        <tr>
          <td align="center" width="60%">
            <q-card dense class="q-ma-md">
              <q-card-section>
                <div class="q-gutter-sm items-center">
                  <q-icon name="flight" />
                  <div>
                    <div class="text-weight-bold">Scheduled Leave</div>
                    <div class="text-caption">
                      Leave Tracker: Keep an eye on who's out and when.
                    </div>
                  </div>
                </div>
              </q-card-section>
              <q-card>
                <q-card-section>
                  <q-splitter
                    class="row"
                    v-model="leaveSchedules.splitterModel"
                  >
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
                            <b style="font-size: medium">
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
                            <q-list
                              bordered
                              style="max-height: 300px; overflow-y: auto"
                            >
                              <q-item
                                v-ripple
                                v-for="(ee_involved, index) in ee_deets.ee"
                                :key="index"
                              >
                                <q-item-section avatar>
                                  <q-avatar rounded>
                                    <img
                                      :src="
                                        ee_involved.img_src
                                          ? ee_involved.img_src
                                          : placeholder
                                      "
                                    />
                                  </q-avatar>
                                </q-item-section>
                                <q-item-section
                                  style="
                                    font-size: small;
                                    font-style: italic;
                                    font-weight: bold;
                                    font-family: 'Courier New', Courier,
                                      monospace;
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
            </q-card>
          </td>
          <td align="center" style="vertical-align: top" width="40%">
            <q-card dense class="q-ma-md">
              <canvas class="q-pa-sm" id="retentionLine"></canvas
            ></q-card>
            <q-card dense class="q-ma-md">
              <q-card-section>
                <div class="text-h6">Retention Rate</div>
                <div class="text-caption">
                  Visual representation of the current retention rate
                </div>
              </q-card-section>

              <q-card-section>
                <div class="row items-center justify-between">
                  <div class="text-body1">
                    <b>{{ details.retentionRate }}%</b>
                  </div>
                  <q-linear-progress
                    :value="details.retentionRate / 100"
                    :color="
                      details.retentionRate <= 70
                        ? 'red'
                        : details.retentionRate >= 71
                        ? 'amber'
                        : details.retentionRate >= 85
                        ? 'green'
                        : 'primary'
                    "
                    track-color="grey-7"
                    rounded
                    class="w-full"
                  />
                </div>
              </q-card-section>
            </q-card>
            <!-- turnover -->
            <q-card dense class="q-ma-md">
              <q-card-section>
                <div class="text-h6">Turnover Rate</div>
                <div class="text-caption">
                  Visual representation of the current turnover rate
                </div>
              </q-card-section>

              <q-card-section>
                <div class="row items-center justify-between">
                  <div class="text-body1">
                    <b>{{ details.turnoverRate }}%</b>
                  </div>
                  <q-linear-progress
                    :value="details.turnoverRate / 100"
                    :color="
                      details.turnoverRate <= 15
                        ? 'green'
                        : details.turnoverRate <= 29
                        ? 'amber'
                        : details.turnoverRate >= 30
                        ? 'red'
                        : 'primary'
                    "
                    track-color="grey-7"
                    rounded
                    class="w-full"
                  />
                </div>
              </q-card-section>
            </q-card>
          </td>
        </tr>
      </table>
    </div>
  </CardContainer>
  <LoadingComponent :isSubmitting="loading" />
</template>
