<script setup>
import { useQuasar } from "quasar";
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";

const $q = useQuasar();

defineProps({
  filter: {
    type: String,
    default: "",
  },
  tab: {
    type: String,
    default: "",
  },
});

defineEmits([
  "add",
  "excel",
  "filter",
  "update:filter",
  "update:tab",
]);
</script>

<template>
  <TableSearchToolbar
    :model-value="filter"
    input-class="col-xs-12 col-md-2 q-pa-md"
    appearance="outlined"
    @update:model-value="$emit('update:filter', $event)"
  >
    <template v-slot:actions>
      <q-btn dense flat icon="add" label="New" color="primary" @click="$emit('add')">
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          New Entry
        </q-tooltip>
      </q-btn>

      <q-space />
      <q-tabs
        v-if="!$q.screen.lt.md"
        :model-value="tab"
        narrow-indicator
        dense
        align="justify"
        class="text-secondary"
        @update:model-value="$emit('update:tab', $event)"
      >
        <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
        <q-tab :ripple="{ color: 'primary' }" name="Pending" label="Pending" />
        <q-tab :ripple="{ color: 'primary' }" name="Class A" label="Class A" />
        <q-tab :ripple="{ color: 'primary' }" name="Class B" label="Class B" />
        <q-tab :ripple="{ color: 'primary' }" name="Class C" label="Class C" />
        <q-tab :ripple="{ color: 'primary' }" name="Class D" label="Class D" />
      </q-tabs>

      <q-space />
      <q-btn color="primary" dense flat icon="archive" align="center" @click="$emit('excel')">
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          Generate Excel
        </q-tooltip>
      </q-btn>
      <q-btn color="primary" dense flat icon="filter_alt" align="center" @click="$emit('filter')">
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          Filter Table
        </q-tooltip>
      </q-btn>
    </template>
  </TableSearchToolbar>
</template>
