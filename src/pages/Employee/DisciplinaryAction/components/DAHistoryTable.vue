<script setup>
import { truncateData } from "src/hooks/dataManipulation";
import ChipStatus from "./ChipStatus.vue";

defineProps({
  columns: Array,
  dense: Boolean,
  loading: Boolean,
  rows: Array,
});

const emit = defineEmits(["cancel", "edit", "print"]);
</script>

<template>
  <q-table
    :dense="dense"
    :rows="rows"
    :columns="columns"
    row-key="UniqueId"
    :loading="loading"
    :rows-per-page-options="[5, 10, 15, 20]"
    no-data-label="No Records Available."
  >
    <template #body-cell-description="props">
      <q-td :props="props">
        {{
          props.row.description
            ? truncateData(props.row.description, 60)
            : "No Indicated Description"
        }}
        <q-tooltip
          v-if="props.row.description"
          content-class="bg-grey-9 text-white"
          :offset="[5, 5]"
        >
          {{ props.row.description }}
        </q-tooltip>
      </q-td>
    </template>

    <template #body-cell-suspensionDates="props">
      <q-td :props="props">
        {{
          props.row.suspensionDates
            ? truncateData(props.row.suspensionDates, 35)
            : "No Suspension Dates"
        }}
        <q-tooltip
          v-if="props.row.suspensionDates"
          content-class="bg-grey-9 text-white"
          :offset="[5, 5]"
        >
          {{ props.row.suspensionDates }}
        </q-tooltip>
      </q-td>
    </template>

    <template #body-cell-cancel="props">
      <q-td :props="props">
        <ChipStatus :status="props.row.cancel" />
      </q-td>
    </template>

    <template #body-cell-action="props">
      <q-td>
        <q-btn
          dense
          round
          flat
          icon="edit"
          align="center"
          @click="emit('edit', props.row.UniqueId)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Edit
          </q-tooltip>
        </q-btn>
        <q-btn
          dense
          round
          flat
          icon="cancel"
          align="center"
          @click="emit('cancel', props.row.UniqueId)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Cancel
          </q-tooltip>
        </q-btn>
        <q-btn
          dense
          round
          flat
          icon="print"
          align="center"
          @click="emit('print', props.row.UniqueId)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Print
          </q-tooltip>
        </q-btn>
      </q-td>
    </template>
  </q-table>
</template>
