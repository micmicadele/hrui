<script setup>
import TableYearFilter from "src/components/tables/TableYearFilter.vue";

defineProps({
  addLabel: {
    type: String,
    default: "New",
  },
  addTooltip: {
    type: String,
    default: "New Entry",
  },
  year: {
    type: [Number, String],
    default: () => new Date().getFullYear(),
  },
});

defineEmits(["add", "update:year"]);
</script>

<template>
  <q-btn
    class="q-pr-md"
    dense
    flat
    icon="add"
    :label="addLabel"
    color="primary"
    @click="$emit('add')"
  >
    <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
      {{ addTooltip }}
    </q-tooltip>
  </q-btn>

  <q-space />

  <TableYearFilter
    :model-value="year"
    label="Filter by Year"
    append-icon="filter_alt"
    @update:model-value="$emit('update:year', $event)"
  />
</template>
