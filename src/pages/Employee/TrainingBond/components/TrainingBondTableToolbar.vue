<script setup>
import StatusYearTableToolbar from "src/components/tables/StatusYearTableToolbar.vue";

defineProps({
  filter: {
    type: String,
    default: "",
  },
  year: {
    type: [Number, String],
    default: () => new Date().getFullYear(),
  },
  isHr: {
    type: [Number, String],
    default: 0,
  },
});

defineEmits(["add", "update:filter", "update:year"]);
</script>

<template>
  <StatusYearTableToolbar
    :show-add="isHr == 1"
    :show-tabs="false"
    add-tooltip="New Bond"
    :filter="filter"
    input-class="q-pl-md"
    :year="year"
    @add="$emit('add')"
    @update:filter="$emit('update:filter', $event)"
    @update:year="$emit('update:year', $event)"
  />
</template>
