<script setup>
import StatusYearTableToolbar from "src/components/tables/StatusYearTableToolbar.vue";

defineProps({
  filter: {
    type: String,
    default: "",
  },
  isHr: {
    type: [Number, String],
    default: 0,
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
    :show-add="+isHr === 1"
    :filter="filter"
    :tab="tab"
    :tabs="[
      { name: '', label: 'All' },
      { name: '0', label: 'Ongoing' },
      { name: '1', label: 'Done' },
    ]"
    :year="year"
    add-tooltip="New Temporary Branch Assignment"
    @add="$emit('add')"
    @update:filter="$emit('update:filter', $event)"
    @update:tab="$emit('update:tab', $event)"
    @update:year="$emit('update:year', $event)"
  />
</template>
