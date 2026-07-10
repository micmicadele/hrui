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
      type="number"
      step="any"
      v-model="data.compensation"
      label="Compensation"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template>
    </q-input>
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="any"
      v-model="data.medical_and_hospitalization"
      label="Medical and Hospitalization"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template>
    </q-input>
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="any"
      v-model="data.burial_expenses"
      label="Burial"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template>
    </q-input>
  </div>
  <p class="q-px-md">Manhour(s) Lost</p>
  <div class="row">
    <q-input
      outlined
      type="number"
      step="any"
      class="col-xs-12 col-md-6 q-pa-md"
      label="Time lost on day of injury (Hour)"
      v-model="data.time_lost_on_day_of_accident_hours"
    >
      <template v-slot:prepend> <q-icon name="timer" /></template
    ></q-input>
    <q-input
      outlined
      type="number"
      step="any"
      class="col-xs-12 col-md-6 q-pa-md"
      label="Time lost on day of injury (Minutes)"
      v-model="data.time_lost_on_day_of_accident_mins"
    >
      <template v-slot:prepend> <q-icon name="alarm" /></template
    ></q-input>
  </div>
  <div class="row">
    <q-input
      outlined
      type="number"
      step="any"
      class="col-xs-12 col-md-6 q-pa-md"
      label="Time lost on subsequent days (Hour)"
      placeholder="(treatment or other reasons)"
      v-model="data.time_lost_on_subsequent_days_hours"
    >
      <template v-slot:prepend> <q-icon name="timer" /></template
    ></q-input>
    <q-input
      outlined
      type="number"
      step="any"
      class="col-xs-12 col-md-6 q-pa-md"
      label="Time lost on subsequent days (Minutes)"
      placeholder="(treatment or other reasons)"
      v-model="data.time_lost_on_subsequent_days_mins"
    >
      <template v-slot:prepend> <q-icon name="alarm" /></template
    ></q-input>
  </div>
  <div class="row">
    <q-input
      outlined
      type="number"
      step="any"
      class="col-xs-12 col-md-6 q-pa-md"
      label="Time on light work/reduced output (%)"
      v-model="data.time_on_light_work_percentage"
    >
      <template v-slot:prepend> <q-icon name="percent" /></template
    ></q-input>
    <q-input
      outlined
      type="number"
      step="any"
      class="col-xs-12 col-md-6 q-pa-md"
      label="Time on light work/reduced output Day(s)"
      v-model="data.time_on_light_work_days"
    >
      <template v-slot:prepend> <q-icon name="event" /></template
    ></q-input>
  </div>
</template>
