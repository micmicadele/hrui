<script setup>
import { computed } from "vue";
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";

const props = defineProps({
  columns: {
    type: Array,
    default: () => [],
  },
  filter: {
    type: String,
    default: "",
  },
  loading: Boolean,
  rows: {
    type: Array,
    default: () => [],
  },
  searchAppearance: {
    type: String,
    default: "",
  },
  searchInputClass: {
    type: String,
    default: "",
  },
  showExcelAll: Boolean,
  showExcelRange: Boolean,
  title: {
    type: String,
    default: "Payroll Cutoffs",
  },
});

const emit = defineEmits([
  "excel-all",
  "excel-range",
  "print-all",
  "print-range",
  "print-row",
  "update:filter",
]);

const filterModel = computed({
  get: () => props.filter,
  set: (value) => emit("update:filter", value),
});
</script>

<template>
  <q-table
    flat
    dense
    :rows="rows"
    :columns="columns"
    row-key="id"
    :filter="filterModel"
    :loading="loading"
    :title="title"
    :rows-per-page-options="[10, 20]"
    no-data-label="No Records available."
  >
    <template #top>
      <TableSearchToolbar
        v-model="filterModel"
        :appearance="searchAppearance"
        :input-class="searchInputClass"
      >
        <template #actions>
          <q-btn-dropdown
            class="q-mr-md"
            split
            color="primary"
            push
            glossy
            no-caps
            icon="print"
            label="Print"
          >
            <q-list>
              <q-item clickable v-close-popup @click="emit('print-all')">
                <q-item-section>
                  <q-item-label>All Finalized DTR</q-item-label>
                </q-item-section>
                <q-tooltip class="bg-primary"
                  >Print all finalized DTR</q-tooltip
                >
              </q-item>

              <q-item
                v-if="showExcelAll"
                clickable
                v-close-popup
                @click="emit('excel-all')"
              >
                <q-item-section>
                  <q-item-label>Generate Excel for Finalized DTR</q-item-label>
                </q-item-section>
                <q-tooltip class="bg-primary"
                  >Generate all finalized DTR</q-tooltip
                >
              </q-item>

              <q-item clickable v-close-popup @click="emit('print-range')">
                <q-item-section>
                  <q-item-label>Finalized DTR by date</q-item-label>
                </q-item-section>
                <q-tooltip class="bg-primary"
                  >Print finalized DTR by date</q-tooltip
                >
              </q-item>

              <q-item
                v-if="showExcelRange"
                clickable
                v-close-popup
                @click="emit('excel-range')"
              >
                <q-item-section>
                  <q-item-label
                    >Generate Excel Finalized DTR by date</q-item-label
                  >
                </q-item-section>
                <q-tooltip class="bg-primary"
                  >Generate finalized DTR by date</q-tooltip
                >
              </q-item>
            </q-list>
          </q-btn-dropdown>
          <q-space />
        </template>
      </TableSearchToolbar>
    </template>

    <template #body-cell-action="props">
      <q-td>
        <q-btn
          dense
          round
          flat
          icon="print"
          align="center"
          @click="emit('print-row', props.row)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            PRINT DTR
          </q-tooltip>
        </q-btn>
      </q-td>
    </template>
  </q-table>
</template>
