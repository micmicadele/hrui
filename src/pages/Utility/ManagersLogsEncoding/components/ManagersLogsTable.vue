<script setup>
import { formatDate } from "src/hooks/convertDateToDay";
import EditableDateTimeTableCell from "src/components/tables/EditableDateTimeTableCell.vue";

defineProps({
  columns: {
    type: Array,
    default: () => [],
  },
  rows: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["update-log"]);

const logColumns = ["in1", "out1", "in2", "out2"];
</script>

<template>
  <q-table
    dense
    :rows="rows"
    :columns="columns"
    :rows-per-page-options="[0, 0]"
    no-data-label="No Records Available."
  >
    <template #body="props">
      <q-tr :props="props" class="bg-white">
        <q-td key="trdate" :props="props">
          <div class="q-mx-sm">
            {{ props.row.date }}
            {{ formatDate(props.row.trdate) }}
          </div>
        </q-td>

        <q-td
          v-for="column in logColumns"
          :key="column"
          :props="props"
        >
          <EditableDateTimeTableCell
            v-model="props.row[column]"
            :date-label="formatDate(props.row.trdate)"
            @confirm="emit('update-log', { row: props.row, column })"
          />
        </q-td>
      </q-tr>
    </template>
  </q-table>
</template>
