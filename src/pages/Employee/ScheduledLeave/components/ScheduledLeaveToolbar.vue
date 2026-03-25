<script setup>
import { computed } from "vue";
import { useQuasar } from "quasar";
import { redirect } from "../constants/route-names";

const props = defineProps({
  tab: String,
  year: Number,
  filter: String,
});

const emit = defineEmits(["update:tab", "update:year", "update:filter", "print"]);

const $q = useQuasar();
const link = redirect();

const selectedTab = computed({
  get: () => props.tab,
  set: (value) => emit("update:tab", value),
});

const selectedYear = computed({
  get: () => props.year,
  set: (value) => emit("update:year", value),
});

const searchFilter = computed({
  get: () => props.filter,
  set: (value) => emit("update:filter", value),
});
</script>

<template>
  <q-btn-dropdown class="col-xs-12 col-md-2" color="primary" label="Schedule">
    <q-list>
      <q-item clickable v-close-popup @click="link.add_page()">
        <q-item-section avatar>
          <q-avatar icon="add" color="primary" text-color="white" />
        </q-item-section>
        <q-item-section>
          <q-item-label>New</q-item-label>
        </q-item-section>
      </q-item>

      <q-item clickable v-close-popup @click="emit('print')">
        <q-item-section avatar>
          <q-avatar icon="print" color="primary" text-color="white" />
        </q-item-section>
        <q-item-section>
          <q-item-label>Print</q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
  </q-btn-dropdown>

  <q-space />

  <q-tabs
    v-if="!$q.screen.lt.md"
    v-model="selectedTab"
    narrow-indicator
    dense
    align="justify"
    class="text-secondary"
  >
    <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
    <q-tab :ripple="{ color: 'primary' }" name="0" label="For Approval" />
    <q-tab :ripple="{ color: 'primary' }" name="2" label="Posted" />
    <q-tab :ripple="{ color: 'primary' }" name="3" label="Disapproved" />
  </q-tabs>

  <q-space />

  <q-select
    outlined
    dense
    class="col-xs-12 col-md-2 q-pa-sm"
    :options="[
      { label: +selectedYear - 2, value: +selectedYear - 2 },
      { label: +selectedYear - 1, value: +selectedYear - 1 },
      { label: +selectedYear, value: +selectedYear },
      { label: +selectedYear + 1, value: +selectedYear + 1 },
      { label: +selectedYear + 2, value: +selectedYear + 2 },
    ]"
    label="Year"
    v-model="selectedYear"
    option-label="label"
    option-value="value"
    emit-value
    map-options
  />

  <q-input
    class="col-xs-12 col-md-2 q-pa-sm"
    outlined
    dense
    debounce="300"
    v-model="searchFilter"
    placeholder="Search"
  >
    <template #append>
      <q-icon name="search" />
    </template>
  </q-input>
</template>
