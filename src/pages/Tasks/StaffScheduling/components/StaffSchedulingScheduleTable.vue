<script setup>
import CardContainer from "src/components/CardContainer.vue";
import TimePickerField from "src/components/forms/TimePickerField.vue";

defineProps({
  columns: Array,
  dense: Boolean,
  rows: Array,
  submitting: Boolean,
  validateTime: Function,
});

const emit = defineEmits(["format-time", "remove"]);

const restDayOptions = [
  { label: "Monday", value: "1" },
  { label: "Tuesday", value: "2" },
  { label: "Wednesday", value: "3" },
  { label: "Thursday", value: "4" },
  { label: "Friday", value: "5" },
  { label: "Saturday", value: "6" },
  { label: "Sunday", value: "7" },
];

const timeFields = ["in1", "out1", "in2", "out2"];

const getTimeFieldDisabled = (row, field) =>
  (field === "in2" || field === "out2") && row.in2 == "-";

const getRestDayLabel = (row) =>
  `Select ${row.no_of_rd_days} rest day${row.no_of_rd_days == 1 ? "" : "s"}`;
</script>

<template>
  <CardContainer>
    <q-table
      flat
      title="Schedule"
      row-key="row_key"
      :dense="dense"
      :rows="rows"
      :columns="columns"
      :rows-per-page-options="[0]"
      :loading="submitting"
    >
      <template
        v-for="timeField in timeFields"
        :key="timeField"
        #[`body-cell-${timeField}`]="props"
      >
        <q-td>
          <TimePickerField
            dense
            class-name="q-pa-md"
            :disable="getTimeFieldDisabled(props.row, timeField)"
            :rules="[validateTime]"
            v-model="props.row[timeField]"
            @blur="emit('format-time', { field: timeField, row: props.row })"
          />
        </q-td>
      </template>

      <template #body-cell-restday="props">
        <q-td>
          <q-select
            dense
            multiple
            outlined
            option-value="value"
            emit-value
            map-options
            :options="restDayOptions"
            :label="getRestDayLabel(props.row)"
            :max-values="props.row.no_of_rd_days"
            v-model="props.row.rest_days"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ getRestDayLabel(props.row) }}
            </q-tooltip>
          </q-select>
        </q-td>
      </template>

      <template #body-cell-action="props">
        <q-td>
          <q-btn
            color="red"
            dense
            round
            flat
            icon="remove"
            align="center"
            @click="emit('remove', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Remove
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </CardContainer>
</template>
