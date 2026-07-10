<script setup>
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
  title: String,
});

const { data } = toRefs(props);
</script>
<template>
  <div class="text-body2 text-grey q-ma-sm">{{ title }}</div>
  <div class="row">
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.agency_involved"
      label="Agency Involved"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.agency_part_involved"
      label="Agency Part Involved"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.accident_type"
      label="Accident Type"
    />
  </div>
  <div class="row">
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.unsafe_condition"
      label="Unsafe mechanical/physical condition"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.unsafe_act"
      label="The Unsafe act"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.contributing_factor"
      label="Contributing factor(s) if any"
    />
  </div>
</template>
