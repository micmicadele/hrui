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

defineEmits(["add", "update:filter", "update:tab", "update:year"]);
</script>

<template>
  <StatusYearTableToolbar
    add-label="New"
    add-tooltip="New Entry"
    :filter="filter"
    :tab="tab"
    :year="year"
    @add="$emit('add')"
    @update:filter="$emit('update:filter', $event)"
    @update:tab="$emit('update:tab', $event)"
    @update:year="$emit('update:year', $event)"
  />
</template>
