<script setup>
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";

defineProps({
  filter: {
    type: String,
    default: "",
  },
});

defineEmits(["update:filter"]);
</script>

<template>
  <TableSearchToolbar
    :model-value="filter"
    input-class=""
    @update:model-value="$emit('update:filter', $event)"
  />
</template>
