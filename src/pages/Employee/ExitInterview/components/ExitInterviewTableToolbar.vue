<script setup>
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";
import TableYearFilter from "src/components/tables/TableYearFilter.vue";

defineProps({
  filter: {
    type: String,
    default: "",
  },
  tab: {
    type: String,
    default: "0",
  },
  year: {
    type: [Number, String],
    default: () => new Date().getFullYear(),
  },
});

defineEmits([
  "print-blank",
  "print-summary",
  "update:filter",
  "update:tab",
  "update:year",
]);
</script>

<template>
  <TableSearchToolbar
    :model-value="filter"
    input-class=""
    appearance="outlined"
    @update:model-value="$emit('update:filter', $event)"
  >
    <template #actions>
      <q-btn-dropdown color="primary" label="Print">
        <q-list>
          <q-item clickable v-close-popup @click="$emit('print-blank')">
            <q-item-section avatar>
              <q-avatar icon="print" color="primary" text-color="white" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Blank Form </q-item-label>
            </q-item-section>
          </q-item>
          <q-item clickable v-close-popup @click="$emit('print-summary')">
            <q-item-section avatar>
              <q-avatar icon="print" color="primary" text-color="white" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Summary Report </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-btn-dropdown>

      <q-space />
      <q-tabs
        :model-value="tab"
        narrow-indicator
        dense
        align="justify"
        class="text-secondary"
        @update:model-value="$emit('update:tab', $event)"
      >
        <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
        <q-tab :ripple="{ color: 'primary' }" name="1" label="Done" />
      </q-tabs>
      <q-space />

      <TableYearFilter
        appearance="outlined"
        :model-value="year"
        label="Filter by Year"
        append-icon="filter_alt"
        @update:model-value="$emit('update:year', $event)"
      />
    </template>
  </TableSearchToolbar>
</template>
