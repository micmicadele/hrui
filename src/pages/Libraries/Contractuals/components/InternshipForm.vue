<script setup>
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>
<template>
  <p class="text-subtitle1">Additional Details</p>
  <div class="row">
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Time Schedule"
      v-model="data.firstname"
    />
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Required Hours"
      v-model="data.required_hours"
      type="number"
      min:0
      step="0.5"
    />
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Allowance"
      v-model="data.allowance"
      type="number"
      min:0
      step="0.5"
    />
  </div>
  1

  <div class="row">
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Role"
      v-model="data.role"
    />
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Department"
      v-model="data.department"
    />
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Division"
      v-model="data.division"
    />
  </div>
</template>
