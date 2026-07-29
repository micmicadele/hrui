<script setup>
import { computed, onMounted, ref } from "vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { BarChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { useAnalyticsStore } from "src/stores/Dashboard/hr-analytics-store";

use([
  BarChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
]);

const dashboardStore = useAnalyticsStore();

const loading = ref(false);
const comparison = ref(null);
const emptyMessage = ref("");

const hasComparison = computed(
  () =>
    comparison.value?.categories?.length &&
    comparison.value?.current?.length &&
    comparison.value?.previous?.length
);

const findArray = (sources, keys) => {
  for (const source of sources) {
    for (const key of keys) {
      if (Array.isArray(source?.[key])) return source[key];
    }
  }

  return null;
};

const percentageKeys = {
  current: [
    "current_percentages",
    "current_percentage",
    "current_score_percentages",
    "current_score_percentage",
    "current_evaluation_percentages",
    "current_evaluation_percentage",
  ],
  previous: [
    "previous_percentages",
    "previous_percentage",
    "previous_score_percentages",
    "previous_score_percentage",
    "previous_evaluation_percentages",
    "previous_evaluation_percentage",
  ],
};

const getApiPercentages = (type) => {
  const data = comparison.value || {};

  return findArray(
    [
      data,
      data.current_evaluation,
      data.previous_evaluation,
      data.currentEvaluation,
      data.previousEvaluation,
    ],
    percentageKeys[type]
  );
};

const normalizeChartValue = (value) => {
  const parsed = Number.parseFloat(String(value).replace("%", ""));

  return Number.isFinite(parsed) ? parsed : 0;
};

const formatApiPercentage = (value) => {
  if (value === null || value === undefined || value === "") return "";

  const text = String(value);

  return text.includes("%") ? text : `${text}%`;
};

const currentApiPercentages = computed(() => getApiPercentages("current"));
const previousApiPercentages = computed(() => getApiPercentages("previous"));
const hasApiPercentages = computed(
  () => currentApiPercentages.value?.length || previousApiPercentages.value?.length
);
const currentChartValues = computed(() =>
  hasApiPercentages.value
    ? (currentApiPercentages.value || []).map(normalizeChartValue)
    : comparison.value?.current || []
);
const previousChartValues = computed(() =>
  hasApiPercentages.value
    ? (previousApiPercentages.value || []).map(normalizeChartValue)
    : comparison.value?.previous || []
);
const currentChartLabels = computed(() =>
  (currentApiPercentages.value || []).map(formatApiPercentage)
);
const previousChartLabels = computed(() =>
  (previousApiPercentages.value || []).map(formatApiPercentage)
);
const percentageMaxes = computed(() =>
  findArray([comparison.value || {}], [
    "percentage_maxes",
    "percentage_max",
    "score_maxes",
    "score_max",
  ])
);
const apiPercentageDifferences = computed(() =>
  findArray([comparison.value || {}], [
    "percentage_differences",
    "percentage_difference",
    "score_differences",
    "score_difference",
  ])
);
const chartAxisMax = computed(() => {
  if (!hasApiPercentages.value) return 5;

  const max = Math.max(...(percentageMaxes.value || []).map(normalizeChartValue));

  return max || 100;
});

const chartSeriesData = (values, labels) =>
  values.map((value, index) => ({
    value,
    label: labels[index] || value,
  }));

const chartOption = computed(() => ({
  color: ["#00a6ff", "#ff8a00"],
  grid: {
    top: 34,
    right: 18,
    bottom: 78,
    left: 38,
  },
  tooltip: {
    trigger: "axis",
    axisPointer: {
      type: "shadow",
    },
    triggerOn: "mousemove|click",
    confine: true,
    enterable: true,
    hideDelay: 250,
    formatter: (params) =>
      [
        params[0]?.axisValue || "",
        ...params.map((item) => `${item.marker}${item.seriesName}: ${item.data.label}`),
      ].join("<br />"),
    textStyle: {
      fontSize: 11,
    },
    padding: [6, 8],
  },
  legend: {
    bottom: 0,
    itemHeight: 9,
    itemWidth: 22,
    textStyle: {
      color: "#1f2937",
      fontSize: 12,
      fontWeight: 600,
    },
  },
  xAxis: {
    type: "category",
    data: comparison.value?.categories || [],
    axisLabel: {
      color: "#334155",
      fontSize: 10,
      interval: 0,
      margin: 12,
      overflow: "truncate",
      rotate: 18,
      width: 92,
    },
    axisLine: {
      lineStyle: {
        color: "#edf1f6",
      },
    },
    axisTick: {
      show: false,
    },
  },
  yAxis: {
    type: "value",
    max: chartAxisMax.value,
    axisLabel: {
      color: "#6b7280",
      fontSize: 11,
      formatter: (value) => (hasApiPercentages.value ? `${value}` : value),
    },
    splitLine: {
      lineStyle: {
        color: "#edf1f6",
      },
    },
    axisLine: {
      show: false,
    },
    axisTick: {
      show: false,
    },
  },
  series: [
    {
      type: "bar",
      name: "Current",
      barMaxWidth: 24,
      barGap: "18%",
      itemStyle: {
        color: "#00a6ff",
        borderRadius: [6, 6, 0, 0],
      },
      data: chartSeriesData(currentChartValues.value, currentChartLabels.value),
      label: {
        show: true,
        position: "top",
        color: "#008be0",
        fontSize: 10,
        fontWeight: 700,
        formatter: ({ data }) => data.label,
      },
      emphasis: {
        focus: "series",
      },
      markPoint: {
        symbol: "circle",
        symbolSize: 9,
        label: {
          show: false,
        },
        itemStyle: {
          color: "#ffffff",
          borderColor: "#00a6ff",
          borderWidth: 2,
        },
        data: currentChartValues.value.map((value, index) => ({
          coord: [index, value],
        })),
      },
    },
    {
      type: "bar",
      name: "Previous",
      barMaxWidth: 24,
      itemStyle: {
        color: "#ff8a00",
        borderRadius: [6, 6, 0, 0],
      },
      data: chartSeriesData(previousChartValues.value, previousChartLabels.value),
      label: {
        show: true,
        position: "top",
        color: "#d97706",
        fontSize: 10,
        fontWeight: 700,
        formatter: ({ data }) => data.label,
      },
      emphasis: {
        focus: "series",
      },
      markPoint: {
        symbol: "circle",
        symbolSize: 9,
        label: {
          show: false,
        },
        itemStyle: {
          color: "#ffffff",
          borderColor: "#ff8a00",
          borderWidth: 2,
        },
        data: previousChartValues.value.map((value, index) => ({
          coord: [index, value],
        })),
      },
    },
  ],
}));

const formatAttribute = (attribute) =>
  String(attribute || "")
    .replace(/\s*-\s*(Punctuality|Accuracy)\b/gi, "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*-\s*/, "").trim())
    .filter(
      (line) => line && !["punctuality", "accuracy"].includes(line.toLowerCase())
    )
    .join(" ")
    .trim();

const getInsightAttribute = (item) =>
  item?.current_attribute ||
  item?.currentAttribute ||
  item?.current?.attribute ||
  item?.attribute;

const getCurrentEvaluationInsights = (type) => {
  const data = comparison.value || {};
  const current = data.current_evaluation_insights || data.currentEvaluation || {};
  const fallbackKey = type === "improved" ? "improved" : "declined";
  const currentKey =
    type === "improved" ? "current_improved" : "current_declined";

  return (
    data[currentKey] ||
    current[fallbackKey] ||
    current[currentKey] ||
    data[fallbackKey] ||
    []
  );
};

const filterVisibleInsights = (insights = []) =>
  insights.filter((item) => formatAttribute(getInsightAttribute(item)));

const improvedInsights = computed(() =>
  filterVisibleInsights(getCurrentEvaluationInsights("improved"))
);
const declinedInsights = computed(() =>
  filterVisibleInsights(getCurrentEvaluationInsights("declined"))
);
const hasAttributeInsights = computed(
  () => improvedInsights.value.length || declinedInsights.value.length
);

const loadComparison = async () => {
  loading.value = true;
  emptyMessage.value = "";

  try {
    const response = await dashboardStore.getMyPerformanceComparison();
    comparison.value = response.data;

    if (!hasComparison.value) {
      emptyMessage.value =
        response.data?.message ||
        "No previous evaluation available for comparison.";
    }
  } catch (error) {
    comparison.value = null;
    emptyMessage.value =
      error?.response?.data?.message ||
      "No previous evaluation available for comparison.";
  } finally {
    loading.value = false;
  }
};

onMounted(loadComparison);
</script>

<template>
  <q-card flat bordered class="performance-card">
    <q-card-section class="row items-start justify-between performance-header">
      <div>
        <div class="text-subtitle1 text-weight-medium">
          Performance Comparison
        </div>
      </div>
      <q-icon name="radar" color="primary" size="24px" />
    </q-card-section>

    <q-separator />

    <q-card-section class="performance-body">
      <div v-if="loading" class="performance-loading">
        <q-spinner color="primary" size="28px" />
      </div>

      <template v-else-if="hasComparison">
        <div class="comparison-periods q-mb-sm">
          <q-chip dense square color="primary" text-color="white">
            {{ comparison.current_evaluation }}
          </q-chip>
          <span class="text-caption text-grey-7">vs</span>
          <q-chip dense square color="grey-3" text-color="grey-9">
            {{ comparison.previous_evaluation }}
          </q-chip>
        </div>

        <v-chart
          :option="chartOption"
          autoresize
          class="performance-radar"
        />

        <div v-if="hasAttributeInsights" class="attribute-insights">
          <div v-if="improvedInsights.length" class="insight-group">
            <div class="insight-title text-positive">Most Improved</div>
            <div
              v-for="item in improvedInsights"
              :key="`improved-${getInsightAttribute(item)}`"
              class="insight-row"
            >
              <span class="insight-attribute">
                <q-icon name="arrow_upward" color="positive" size="13px" />
                {{ formatAttribute(getInsightAttribute(item)) }}
              </span>
            </div>
          </div>

          <div v-if="declinedInsights.length" class="insight-group">
            <div class="insight-title text-negative">Needs Improvement</div>
            <div
              v-for="item in declinedInsights"
              :key="`declined-${getInsightAttribute(item)}`"
              class="insight-row"
            >
              <span class="insight-attribute">
                <q-icon name="arrow_downward" color="negative" size="13px" />
                {{ formatAttribute(getInsightAttribute(item)) }}
              </span>
            </div>
          </div>
        </div>
      </template>

      <div v-else class="performance-empty text-grey-7">
        <q-icon name="insights" size="24px" class="q-mb-sm" />
        <div>{{ emptyMessage }}</div>
      </div>
    </q-card-section>
  </q-card>
</template>

<style scoped>
.performance-card {
  border-radius: 8px;
}

.performance-loading,
.performance-empty {
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 180px;
  text-align: center;
}

.performance-radar {
  height: 270px;
  width: 100%;
}

.performance-header {
  padding: 10px 12px 8px;
}

.performance-body {
  padding: 10px 12px 12px;
}

.comparison-periods {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.comparison-periods :deep(.q-chip) {
  font-size: 11px;
  margin: 0;
  max-width: 100%;
}

.attribute-insights {
  border-top: 1px solid #edf1f6;
  display: grid;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
}

.insight-group {
  background: #fbfcfe;
  border: 1px solid #edf1f6;
  border-radius: 6px;
  min-width: 0;
  padding: 6px;
}

.insight-title {
  font-size: 10px;
  font-weight: 700;
  margin-bottom: 4px;
  text-transform: uppercase;
}

.insight-row {
  align-items: flex-start;
  display: flex;
  font-size: 10px;
  gap: 8px;
  padding: 2px 0;
}

.insight-attribute {
  align-items: flex-start;
  display: inline-flex;
  flex: 1 1 auto;
  gap: 4px;
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
