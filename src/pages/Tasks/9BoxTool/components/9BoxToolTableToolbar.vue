<script setup>
import StatusYearTableToolbar from "src/components/tables/StatusYearTableToolbar.vue";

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
  <StatusYearTableToolbar
    :filter="filter"
    :tab="tab"
    :year="year"
    add-label="New"
    add-tooltip="New Entry"
    @add="$emit('add')"
    @update:filter="$emit('update:filter', $event)"
    @update:tab="$emit('update:tab', $event)"
    @update:year="$emit('update:year', $event)"
  >
    <template #extra-actions>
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
    </template>
  </StatusYearTableToolbar>
</template>
