<script setup>
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";
import TableYearFilter from "src/components/tables/TableYearFilter.vue";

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
  <TableSearchToolbar
    :model-value="filter"
    input-class="q-pl-md"
    @update:model-value="$emit('update:filter', $event)"
  >
    <template #actions>
      <q-btn
        v-if="isHr == 1"
        class="q-pr-md"
        dense
        flat
        icon="add"
        label="New"
        color="primary"
        @click="$emit('add')"
      >
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          New Bond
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
  </TableSearchToolbar>
</template>
