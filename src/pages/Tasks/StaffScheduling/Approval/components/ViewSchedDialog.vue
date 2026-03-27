<script setup>
import { useQuasar } from "quasar";
import { ref, toRefs } from "vue";
import { view_sched_cols } from "../constants/columns";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();

const daysOfTheWeek = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const days = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

const isRestDay = (val, currentDay) => {
  console.log(val);
  if (!val) return false;

  const rd_arr = val.split(",");

  return rd_arr.some((dayNum) => days[dayNum] === currentDay);
};
const formatLogs = (row) => {
  const normalize = (val) => {
    if (val == null) return null;

    const cleaned = String(val).trim();

    // treat these as null
    if (
      cleaned === "" ||
      cleaned === "-" ||
      cleaned === "--" ||
      cleaned === "---"
    ) {
      return null;
    }

    return cleaned;
  };

  const pairs = [
    [normalize(row.in1), normalize(row.out1)],
    [normalize(row.in2), normalize(row.out2)],
  ];

  const logs = pairs
    .map(([inTime, outTime]) => {
      if (inTime && outTime) return `${inTime} - ${outTime}`;
      if (inTime) return inTime;
      if (outTime) return outTime;
      return null;
    })
    .filter(Boolean);

  return logs.length ? logs.join(" / ") : "-";
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 1200px; max-width: 90vw">
      <q-card-section class="row items-center">
        <q-avatar :icon="dialog.icon" color="primary" text-color="white" />
        <span class="q-ml-md">{{ dialog.title }}</span>
        <q-table
          class="col-12 q-pa-md bordered-table"
          flat
          :dense="$q.screen.lt.md"
          :rows="dialog.data.sched"
          :columns="view_sched_cols"
          row-key="head_id"
          :rows-per-page-options="[0]"
          no-data-label="No Records Available."
        >
          <template
            v-for="day in daysOfTheWeek"
            v-slot:[`body-cell-${day}`]="props"
            :key="`${day}-${props.row.no}`"
          >
            <q-td
              :style="
                isRestDay(props.row.rd, day)
                  ? 'background-color: lightgreen'
                  : ''
              "
            >
              {{
                isRestDay(props.row.rd, day)
                  ? "Rest Day"
                  : formatLogs(props.row)
              }}
            </q-td>
          </template>
        </q-table>
      </q-card-section>

      <q-card-actions class="q-px-md q-mb-md" align="right">
        <q-btn
          dense
          flat
          label="Ok"
          color="primary"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style lang="css">
.bordered-table {
  border: 1px solid #ccc;
}

.bordered-table th,
.bordered-table td {
  border: 1px solid #ccc;
}
</style>
