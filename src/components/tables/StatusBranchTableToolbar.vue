<script setup>
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";

defineProps({
  addLabel: {
    type: String,
    default: "Add Attendee",
  },
  addTooltip: {
    type: String,
    default: "Add Attendee",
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
  branchCode: {
    type: String,
    default: "",
  },
  branchOptions: {
    type: Array,
    default: () => [],
  },
  branchLabel: {
    type: String,
    default: "Filter by Branch",
  },
  branchOptionLabel: {
    type: String,
    default: "BrLoc",
  },
  branchOptionValue: {
    type: String,
    default: "BrCode",
  },
});

defineEmits(["add", "update:filter", "update:tab", "update:branchCode"]);
</script>

<template>
  <TableSearchToolbar
    :model-value="filter"
    input-class=""
    appearance="outlined"
    @update:model-value="$emit('update:filter', $event)"
  >
    <template #actions>
      <q-btn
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

      <q-select
        borderless
        dense
        class="q-px-sm"
        :options="branchOptions"
        :label="branchLabel"
        :model-value="branchCode"
        :option-label="branchOptionLabel"
        :option-value="branchOptionValue"
        emit-value
        map-options
        @update:model-value="$emit('update:branchCode', $event)"
      >
        <template v-slot:prepend>
          <q-icon name="filter_alt" />
        </template>
      </q-select>
    </template>
  </TableSearchToolbar>
</template>
