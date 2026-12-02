<script setup>
import { daExtraction_columns } from "../constants/columns";

defineProps({
  rows: Array,
  filter: String,
});

const emit = defineEmits([
  "update:filter",
  "download-excel",
  "download-pdf",
  "print-dtr",
  "view-filings",
]);
</script>

<template>
  <q-card-section v-if="rows?.length > 0" class="row items-center">
    <q-table
      class="col-12 q-pa-md"
      dense
      :rows="rows"
      :columns="daExtraction_columns"
      row-key=""
      :filter="filter"
      :rows-per-page-options="[5, 10, 15, 20, 30, 40, 50]"
      no-data-label="No Records Available."
    >
      <template #top>
        <p class="text-subtitle1">For Disciplinary Action</p>
        <q-space />
        <q-btn-dropdown
          class="col-xs-12 col-md-2 q-pa-sm"
          color="primary"
          label="Actions"
          auto-close
        >
          <q-list class="q-pa-sm" align="left" style="font-size: medium">
            <q-item clickable @click="emit('download-excel')">
              <q-item-section avatar>
                <q-avatar icon="archive" color="green" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Download as Excel</q-item-label>
              </q-item-section>
            </q-item>
            <q-item clickable @click="emit('download-pdf')">
              <q-item-section avatar>
                <q-avatar icon="print" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Download as PDF</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>

        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          outlined
          dense
          debounce="300"
          :model-value="filter"
          placeholder="Search"
          @update:model-value="emit('update:filter', $event)"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template #body-cell-action="props">
        <q-td>
          <q-btn dense flat icon="print" @click="emit('print-dtr', props.row)">
            <q-tooltip>Print Finalized DTR</q-tooltip>
          </q-btn>
          <q-btn
            dense
            flat
            icon="visibility"
            @click="emit('view-filings', props.row)"
          >
            <q-tooltip>View Filing Requests</q-tooltip>
          </q-btn>
          <q-btn
            dense
            flat
            icon="arrow_outward"
            @click="() => console.log(props.row)"
          >
            <q-tooltip>Generate Memo</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </q-card-section>
</template>
