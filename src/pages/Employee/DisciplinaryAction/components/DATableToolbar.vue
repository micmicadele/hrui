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
    default: "",
  },
  year: {
    type: [Number, String],
    default: () => new Date().getFullYear(),
  },
});

defineEmits([
  "add",
  "open-extraction",
  "open-per-employee-summary",
  "open-summary-report",
  "update:filter",
  "update:tab",
  "update:year",
]);
</script>

<template>
  <TableSearchToolbar
    :model-value="filter"
    input-class="col-xs-12 col-md-2 q-pa-sm"
    appearance="outlined"
    @update:model-value="$emit('update:filter', $event)"
  >
    <template #actions>
      <q-btn-dropdown color="primary" label="Disciplinary Actions">
        <q-list>
          <q-item clickable v-close-popup @click="$emit('add')">
            <q-item-section avatar>
              <q-avatar icon="save" color="primary" text-color="white" />
            </q-item-section>
            <q-item-section>
              <q-item-label>New</q-item-label>
            </q-item-section>
          </q-item>
          <q-item
            clickable
            v-close-popup
            @click="$emit('open-summary-report')"
          >
            <q-item-section avatar>
              <q-avatar icon="print" color="primary" text-color="white" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Summary Report of Violations </q-item-label>
            </q-item-section>
          </q-item>
          <q-item
            clickable
            v-close-popup
            @click="$emit('open-extraction')"
          >
            <q-item-section avatar>
              <q-avatar icon="list_alt" color="primary" text-color="white" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Extraction of Employees for DA</q-item-label>
            </q-item-section>
          </q-item>
          <q-item
            clickable
            v-close-popup
            @click="$emit('open-per-employee-summary')"
          >
            <q-item-section avatar>
              <q-avatar icon="list_alt" color="primary" text-color="white" />
            </q-item-section>
            <q-item-section>
              <q-item-label>DA Report per Employee</q-item-label>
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
        <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
        <q-tab :ripple="{ color: 'primary' }" name="1" label="Cancelled" />
      </q-tabs>
      <q-space />

      <TableYearFilter
        :model-value="year"
        class-name="col-xs-12 col-md-2 q-pa-sm"
        appearance="outlined"
        label="Year"
        :range-before="2"
        :range-after="2"
        @update:model-value="$emit('update:year', $event)"
      />
    </template>
  </TableSearchToolbar>
</template>
