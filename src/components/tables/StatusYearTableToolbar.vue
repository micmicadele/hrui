<script setup>
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";
import TableYearFilter from "src/components/tables/TableYearFilter.vue";

const props = defineProps({
  showAdd: {
    type: Boolean,
    default: true,
  },
  addLabel: {
    type: String,
    default: "New",
  },
  addTooltip: {
    type: String,
    default: "New Entry",
  },
  filter: {
    type: String,
    default: "",
  },
  tab: {
    type: String,
    default: "",
  },
  tabs: {
    type: Array,
    default: () => [
      { name: "", label: "All" },
      { name: "0", label: "Pending" },
      { name: "1", label: "Posted" },
    ],
  },
  year: {
    type: [Number, String],
    default: () => new Date().getFullYear(),
  },
});

defineEmits(["add", "update:filter", "update:tab", "update:year"]);
</script>

<template>
  <TableSearchToolbar
    :model-value="filter"
    input-class=""
    @update:model-value="$emit('update:filter', $event)"
  >
    <template #actions>
      <q-btn
        v-if="showAdd"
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
      <q-tabs
        :model-value="tab"
        narrow-indicator
        dense
        align="justify"
        class="text-secondary"
        @update:model-value="$emit('update:tab', $event)"
      >
        <q-tab
          v-for="tabOption in tabs"
          :key="tabOption.name"
          :ripple="{ color: 'primary' }"
          :name="tabOption.name"
          :label="tabOption.label"
        />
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
