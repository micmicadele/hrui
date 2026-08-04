<script setup>
import moment from "moment";
import { onMounted, reactive, ref, watch, computed } from "vue";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";
import VChart from "vue-echarts";
import * as echarts from "echarts";

const now = moment();
const { fetchCompanies, fetchDepartments, fetchDivisions, extractGraphData } =
  useMRFStore();

const loading = ref(false);
const toggleCharts = ref(false);

/* ================= DROPDOWN OPTIONS ================= */
const options = reactive({
  company: { main: [], dump: [] },
  branch: { main: [], dump: [] },
  department: { main: [], dump: [] },
});

/* ================= FILTERS ================= */
const filters = reactive({
  dateFrom: now.clone().startOf("month").format("YYYY-01-01"),
  dateTo: now.clone().endOf("month").format("YYYY-12-31"),
  department: null,
  company: null,
  branch: null,
});

/* ================= CHART TYPES ================= */
const chartTypes = reactive({
  mrf: "pie",
  applicantStatus: "pie",
  applicantSource: "pie",
  hireRate: "pie",
  requestRate: "pie",
});

const monthlyChartTypes = [
  { label: "Line", value: "line" },
  { label: "Bar", value: "bar" },
  { label: "Pie", value: "pie" },
];

/* ================= GRAPH DATA ================= */
const graphData = reactive({
  mrf: { pieChart: [], barChart: { labels: [], values: [] } },
  appStat: { pieChart: [], barChart: { labels: [], values: [] } },
  appSrc: { pieChart: [], barChart: { labels: [], values: [] } },
  hireRate: { pieChart: [], barChart: { labels: [], values: [] } },
  requestRate: { pieChart: [], barChart: { labels: [], values: [] } },
});

/* ================= FETCH DASHBOARD ================= */
const fetchDashboardData = async () => {
  try {
    loading.value = true;

    const formData = {
      date_period: {
        start_date: filters.dateFrom,
        end_date: filters.dateTo,
      },
      department: filters.department,
      company: filters.company,
      branch: filters.branch,
    };

    const response = await extractGraphData(formData);

    graphData.mrf = response?.data?.mrf || {
      pieChart: [],
      barChart: { labels: [], values: [] },
    };

    graphData.appStat = response?.data?.appStat || {
      pieChart: [],
      barChart: { labels: [], values: [] },
    };

    graphData.appSrc = response?.data?.appSrc || {
      pieChart: [],
      barChart: { labels: [], values: [] },
    };

    graphData.hireRate = response?.data?.hireRate || {
      pieChart: [],
      barChart: { labels: [], values: [] },
    };

    graphData.requestRate = response?.data?.requestRate || {
      pieChart: [],
      barChart: { labels: [], values: [] },
    };
  } catch (error) {
    console.error("Dashboard fetch error:", error);
  } finally {
    loading.value = false;
  }
};

/* ================= FETCH DROPDOWNS ================= */
const fetchData = async (type, param = "") => {
  loading.value = true;
  let response = [];

  switch (type) {
    case "company":
      response = await fetchCompanies();
      break;
    case "branch":
      response = await fetchDivisions(param);
      break;
    case "department":
      response = await fetchDepartments(param);
      break;
  }

  options[type].main = options[type].dump = response;
  loading.value = false;
};

/* ================= RESET ================= */
const resetFilters = () => {
  filters.dateFrom = now.clone().startOf("month").format("YYYY-01-01");
  filters.dateTo = now.clone().endOf("month").format("YYYY-12-31");
  filters.department = null;
  filters.branch = null;
  filters.company = null;
  fetchDashboardData();
};

/* ================= DATE WATCHER ================= */
watch(
  () => [filters.dateFrom, filters.dateTo],
  ([newFrom, newTo], [oldFrom, oldTo]) => {
    if (!newFrom || !newTo) return;

    const from = moment(newFrom, moment.ISO_8601, true);
    const to = moment(newTo, moment.ISO_8601, true);
    if (!from.isValid() || !to.isValid()) return;

    if (newFrom !== oldFrom && from.isAfter(to)) {
      filters.dateTo = from.format("YYYY-MM-DD");
      return;
    }

    if (newTo !== oldTo && to.isBefore(from)) {
      filters.dateFrom = to.format("YYYY-MM-DD");
      return;
    }

    filters.dateFrom = from.format("YYYY-MM-DD");
    filters.dateTo = to.format("YYYY-MM-DD");
  }
);

/* ================= FILTER SEARCH ================= */
const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLowerCase();
    options[type].main = options[type].dump.filter((v) =>
      v.label.toLowerCase().includes(needle)
    );
  });
};

/* ================= DEPENDENCY WATCHERS ================= */
watch(
  () => filters.company,
  (val) => {
    fetchData("branch", val || "all");
    fetchDashboardData();
  }
);

watch(
  () => filters.branch,
  (val) => {
    fetchData("department", val || "all");
    fetchDashboardData();
  }
);

/* ================= CHART BUILDER ================= */
const buildChartOption = (data, type = "bar", title = "") => {
  // Safety check
  if (!data || (!data.pieChart?.length && !data.barChart?.labels?.length)) {
    return {
      title: {
        text: "No Data Available",
        left: "center",
        top: "middle",
        textStyle: { fontSize: 16 },
      },
    };
  }

  /* ================= PIE ================= */
  if (type === "pie") {
    return {
      title: {
        text: "",
        left: "center",
      },
      tooltip: { trigger: "item" },

      series: [
        {
          radius: ["45%", "60%"],
          labelLine: {
            length: 30,
          },
          name: title,
          type: "pie",
          radius: "60%",
          data: data.pieChart.map((d) => ({
            value: d.count ?? d.value ?? 0,
            name: d.label ?? d.name ?? "",
          })),
          label: {
            formatter: "{a|{a}}{abg|}\n{hr|}\n  {b|{b}：}{c}  {per|{d}%}  ",
            backgroundColor: "#F6F8FC",
            borderColor: "#8C8D8E",
            borderWidth: 1,
            borderRadius: 4,
            rich: {
              a: {
                color: "#6E7079",
                lineHeight: 22,
                align: "center",
              },
              hr: {
                borderColor: "#8C8D8E",
                width: "100%",
                borderWidth: 1,
                height: 0,
              },
              b: {
                color: "#4C5058",
                fontSize: 14,
                fontWeight: "bold",
                lineHeight: 33,
              },
              per: {
                color: "#fff",
                backgroundColor: "#4C5058",
                padding: [3, 4],
                borderRadius: 4,
              },
            },
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
        },
      ],
    };
  }

  /* ================= BAR / LINE ================= */
  return {
    title: {
      text: title,
      left: "center",
    },
    tooltip: { trigger: "axis" },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "8%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: data.barChart.labels || [],
    },
    yAxis: {
      type: "value",
    },
    series: [
      {
        name: title,
        type: type,
        data: data.barChart.values || [],
        smooth: type === "line",
      },
    ],
  };
};

/* ================= COMPUTED OPTIONS ================= */
const mrfOption = computed(() =>
  buildChartOption(graphData.mrf, chartTypes.mrf, "MRF Status")
);

const applicantStatusOption = computed(() =>
  buildChartOption(
    graphData.appStat,
    chartTypes.applicantStatus,
    "Applicant Status"
  )
);

const applicantSourceOption = computed(() =>
  buildChartOption(
    graphData.appSrc,
    chartTypes.applicantSource,
    "Applicant Source"
  )
);

const hireRateOption = computed(() =>
  buildChartOption(graphData.hireRate, chartTypes.hireRate, "Hire Rate")
);

const requestRateOption = computed(() =>
  buildChartOption(
    graphData.requestRate,
    chartTypes.requestRate,
    "Request Rate"
  )
);

/* ================= EXPORT ================= */
const exportChart = (chartRef, fileName) => {
  const instance = chartRef?.chart;
  if (!instance) return;

  const url = instance.getDataURL({
    type: "png",
    pixelRatio: 2,
    backgroundColor: "#fff",
  });

  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.png`;
  link.click();
};

const mrfChartRef = ref(null);
const appStatusChartRef = ref(null);
const appSourceChartRef = ref(null);
const hireRateChartRef = ref(null);
const requestRateChartRef = ref(null);

/* ================= INIT ================= */
onMounted(async () => {
  fetchData("company");
  fetchData("branch", "all");
  fetchData("department", "all");
  fetchDashboardData();
});
</script>
<template>
  <div class="row">
    <div class="col-12 q-pa-md">
      <q-expansion-item
        icon="bar_chart"
        v-model="toggleCharts"
        label="Manpower Analytics Dashboard"
        caption="Analyze workforce demand, request trends, and fulfillment performance."
        header-class="text-weight-medium"
      >
        <q-card flat bordered>
          <!-- ================= FILTER SECTION ================= -->
          <q-card-section>
            <div class="row q-col-gutter-md">
              <!-- Date Range -->
              <div class="col-xs-12 col-md-3">
                <q-input
                  outlined
                  v-model="filters.dateFrom"
                  label="From Date"
                  readonly
                  dense
                >
                  <template v-slot:append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date v-model="filters.dateFrom" mask="YYYY-MM-DD">
                          <div class="row items-center justify-end">
                            <q-btn
                              v-close-popup
                              label="Close"
                              color="primary"
                              flat
                            />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>

              <div class="col-xs-12 col-md-3">
                <q-input
                  outlined
                  v-model="filters.dateTo"
                  label="To Date"
                  readonly
                  dense
                >
                  <template v-slot:append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date v-model="filters.dateTo" mask="YYYY-MM-DD">
                          <div class="row items-center justify-end">
                            <q-btn
                              v-close-popup
                              label="Close"
                              color="primary"
                              flat
                            />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <!-- Company -->
              <div class="col-xs-12 col-md-2">
                <q-select
                  outlined
                  dense
                  fill-input
                  use-input
                  hide-selected
                  :options="options.company.main"
                  @filter="
                    (val, update, abort) =>
                      filterFn(val, update, abort, 'company')
                  "
                  label="Company"
                  v-model="filters.company"
                  option-value="value"
                  emit-value
                  map-options
                />
              </div>

              <!-- Branch -->
              <div class="col-xs-12 col-md-2">
                <q-select
                  outlined
                  dense
                  fill-input
                  use-input
                  hide-selected
                  :options="options.branch.main"
                  @filter="
                    (val, update, abort) =>
                      filterFn(val, update, abort, 'branch')
                  "
                  label="Branch"
                  v-model="filters.branch"
                  option-value="value"
                  emit-value
                  map-options
                />
              </div>

              <!-- Department -->
              <div class="col-xs-12 col-md-2">
                <q-select
                  outlined
                  dense
                  fill-input
                  use-input
                  hide-selected
                  :options="options.department.main"
                  @filter="
                    (val, update, abort) =>
                      filterFn(val, update, abort, 'department')
                  "
                  label="Department"
                  v-model="filters.department"
                  option-value="value"
                  emit-value
                  map-options
                />
              </div>

              <!-- Buttons -->
              <div class="col-12 flex justify-end q-gutter-sm q-mt-sm">
                <q-btn
                  color="primary"
                  label="Apply Filters"
                  icon="search"
                  @click="fetchDashboardData"
                />
                <q-btn
                  color="grey-7"
                  outline
                  label="Reset"
                  icon="refresh"
                  @click="resetFilters"
                />
              </div>
            </div>
          </q-card-section>

          <!-- ================= CHART SECTION ================= -->
          <q-card-section>
            <div class="row q-col-gutter-lg">
              <!-- MRF STATUS -->
              <div class="col-xs-12 col-md-6">
                <q-card flat bordered>
                  <q-card-section class="row items-center justify-between">
                    <div class="text-subtitle1 text-weight-medium">
                      Manpower Requests Status
                    </div>
                    <div class="row q-gutter-sm">
                      <q-select
                        dense
                        outlined
                        v-model="chartTypes.mrf"
                        :options="monthlyChartTypes"
                        emit-value
                        map-options
                        style="width: 120px"
                      />
                      <q-btn
                        flat
                        dense
                        icon="download"
                        @click="exportChart(mrfChartRef, 'mrf-status')"
                      />
                    </div>
                  </q-card-section>
                  <q-separator />
                  <q-card-section>
                    <q-skeleton v-if="loading" height="300px" />
                    <VChart
                      v-else
                      ref="mrfChartRef"
                      :option="mrfOption"
                      autoresize
                      style="height: 300px"
                    />
                  </q-card-section>
                </q-card>
              </div>

              <!-- APPLICANT STATUS -->
              <div class="col-xs-12 col-md-6">
                <q-card flat bordered>
                  <q-card-section class="row items-center justify-between">
                    <div class="text-subtitle1 text-weight-medium">
                      Status of Applicants
                    </div>
                    <div class="row q-gutter-sm">
                      <q-select
                        dense
                        outlined
                        v-model="chartTypes.applicantStatus"
                        :options="monthlyChartTypes"
                        emit-value
                        map-options
                        style="width: 120px"
                      />
                      <q-btn
                        flat
                        dense
                        icon="download"
                        @click="
                          exportChart(appStatusChartRef, 'applicant-status')
                        "
                      />
                    </div>
                  </q-card-section>
                  <q-separator />
                  <q-card-section>
                    <q-skeleton v-if="loading" height="300px" />
                    <VChart
                      v-else
                      ref="appStatusChartRef"
                      :option="applicantStatusOption"
                      autoresize
                      style="height: 300px"
                    />
                  </q-card-section>
                </q-card>
              </div>

              <!-- APPLICANT SOURCE -->
              <div class="col-xs-12 col-md-6">
                <q-card flat bordered>
                  <q-card-section class="row items-center justify-between">
                    <div class="text-subtitle1 text-weight-medium">
                      Source of Applicants
                    </div>
                    <div class="row q-gutter-sm">
                      <q-select
                        dense
                        outlined
                        v-model="chartTypes.applicantSource"
                        :options="monthlyChartTypes"
                        emit-value
                        map-options
                        style="width: 120px"
                      />
                      <q-btn
                        flat
                        dense
                        icon="download"
                        @click="
                          exportChart(appSourceChartRef, 'applicant-source')
                        "
                      />
                    </div>
                  </q-card-section>
                  <q-separator />
                  <q-card-section>
                    <q-skeleton v-if="loading" height="300px" />
                    <VChart
                      v-else
                      ref="appSourceChartRef"
                      :option="applicantSourceOption"
                      autoresize
                      style="height: 300px"
                    />
                  </q-card-section>
                </q-card>
              </div>

              <!-- HIRE RATE -->
              <div class="col-xs-12 col-md-6">
                <q-card flat bordered>
                  <q-card-section class="row items-center justify-between">
                    <div class="text-subtitle1 text-weight-medium">
                      Hire Rate
                    </div>
                    <div class="row q-gutter-sm">
                      <q-select
                        dense
                        outlined
                        v-model="chartTypes.hireRate"
                        :options="monthlyChartTypes"
                        emit-value
                        map-options
                        style="width: 120px"
                      />
                      <q-btn
                        flat
                        dense
                        icon="download"
                        @click="exportChart(hireRateChartRef, 'hire-rate')"
                      />
                    </div>
                  </q-card-section>
                  <q-separator />
                  <q-card-section>
                    <q-skeleton v-if="loading" height="300px" />
                    <VChart
                      v-else
                      ref="hireRateChartRef"
                      :option="hireRateOption"
                      autoresize
                      style="height: 300px"
                    />
                  </q-card-section>
                </q-card>
              </div>

              <!-- mrf request grouped by month-->
              <div class="col-xs-12 col-md-6">
                <q-card flat bordered>
                  <q-card-section class="row items-center justify-between">
                    <div class="text-subtitle1 text-weight-medium">
                      MRF Request Rate
                    </div>
                    <div class="row q-gutter-sm">
                      <q-select
                        dense
                        outlined
                        v-model="chartTypes.requestRate"
                        :options="monthlyChartTypes"
                        emit-value
                        map-options
                        style="width: 120px"
                      />
                      <q-btn
                        flat
                        dense
                        icon="download"
                        @click="
                          exportChart(requestRateChartRef, 'request-rate')
                        "
                      />
                    </div>
                  </q-card-section>
                  <q-separator />
                  <q-card-section>
                    <q-skeleton v-if="loading" height="300px" />
                    <VChart
                      v-else
                      ref="requestRateChartRef"
                      :option="requestRateOption"
                      autoresize
                      style="height: 300px"
                    />
                  </q-card-section>
                </q-card>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </q-expansion-item>
    </div>
  </div>
</template>
