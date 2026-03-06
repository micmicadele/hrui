import { boot } from "quasar/wrappers";

import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";

import { BarChart, LineChart, PieChart } from "echarts/charts";

import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent,
} from "echarts/components";

import VChart from "vue-echarts";

// Register only what you need
use([
  CanvasRenderer,
  BarChart,
  LineChart,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent,
]);

export default boot(({ app }) => {
  app.component("VChart", VChart);
});
