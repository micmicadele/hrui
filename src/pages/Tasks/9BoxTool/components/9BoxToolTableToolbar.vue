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
  "print-blank-form",
  "update:filter",
  "update:tab",
  "update:year",
]);
</script>

<template>
  <TableSearchToolbar
    :model-value="filter"
    input-class=""
    @update:model-value="$emit('update:filter', $event)"
  >
    <template #actions>
      <q-btn
        dense
        class="q-pa-md"
        flat
        icon="add"
        label="New"
        color="primary"
        @click="$emit('add')"
      >
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          New Entry
        </q-tooltip>
      </q-btn>
      <q-btn
        dense
        class="q-pa-md"
        flat
        icon="print"
        label="Print Blank Form"
        color="primary"
        @click="$emit('print-blank-form')"
      >
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          Print Blank Assessment Form
        </q-tooltip>
      </q-btn>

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
        <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
        <q-tab :ripple="{ color: 'primary' }" name="1" label="Posted" />
      </q-tabs>
      <q-space />

      <TableYearFilter
        :model-value="year"
        label="Filter by Year"
        append-icon="filter_alt"
        @update:model-value="$emit('update:year', $event)"
      />
    </template>
  </TableSearchToolbar>
</template>
