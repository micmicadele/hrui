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

defineEmits(["update:filter", "update:tab", "update:year"]);
</script>

<template>
  <StatusYearTableToolbar
    :show-add="false"
    :filter="filter"
    :tab="tab"
    :year="year"
    @update:filter="$emit('update:filter', $event)"
    @update:tab="$emit('update:tab', $event)"
    @update:year="$emit('update:year', $event)"
  />
</template>
