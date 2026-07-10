<script setup>
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";
import TableYearFilter from "src/components/tables/TableYearFilter.vue";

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

defineEmits([
  "add",
  "extract-excel",
  "update:filter",
  "update:tab",
  "update:year",
]);
</script>

<template>
  <TableSearchToolbar
    :model-value="filter"
    input-class=""
    @update:model-value="$emit('update:filter', $event)"
  >
    <template #actions>
      <q-btn-dropdown
        split
        color="primary"
        push
        no-caps
        icon="add"
        label="New"
        @click="$emit('add')"
      >
        <q-list>
          <q-item clickable v-close-popup @click="$emit('extract-excel')">
            <q-item-section avatar>
              <q-avatar
                icon="upload_file"
                color="primary"
                text-color="white"
              />
            </q-item-section>
            <q-item-section>
              <q-item-label>Extract Excel</q-item-label>
              <q-item-label caption>Summary of Results</q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-icon name="info" color="green" />
            </q-item-section>
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Generate Excel file for current year
            </q-tooltip>
          </q-item>
        </q-list>
      </q-btn-dropdown>

      <q-space />
      <q-tabs
        :model-value="tab"
        narrow-indicator
        dense
        align="justify"
        class="text-secondary"
        @update:model-value="$emit('update:tab', $event)"
      >
        <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
        <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
        <q-tab :ripple="{ color: 'primary' }" name="1" label="Posted" />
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
