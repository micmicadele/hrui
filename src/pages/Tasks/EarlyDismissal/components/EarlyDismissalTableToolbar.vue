<script setup>
import AddYearTableToolbar from "src/components/tables/AddYearTableToolbar.vue";

defineProps({
  year: {
    type: [Number, String],
    default: () => new Date().getFullYear(),
  },
});

defineEmits(["add", "update:year"]);
</script>

<template>
  <AddYearTableToolbar
    :year="year"
    add-tooltip="New Early Dismissal Order"
    @add="$emit('add')"
    @update:year="$emit('update:year', $event)"
  />
</template>
