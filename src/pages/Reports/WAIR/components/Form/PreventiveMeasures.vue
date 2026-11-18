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
      outlined
      class="col-xs-12 col-md-4 q-pa-md"
      label="Preventive Measures (taken or recommended)"
      v-model="data.preventive_measures"
    />
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-pa-md"
      label="Mechanical guards, personal protective equipment and other safeguards"
      v-model="data.protective_equipment"
    />
    <div class="col-xs-12 col-md-4 q-pa-md flex items-center">
      <q-toggle
        v-model="data.protective_equipment_is_used"
        :true-value="1"
        :false-value="0"
        label="Were all safeguards in use?"
      />
    </div>
  </div>
  <p>Control Instituted</p>
  <div class="row">
    <q-input
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
      label="Engineering"
      placeholder="(i.e installed machine guarding)"
      v-model="data.control_measures_engineering"
    />
    <q-input
      outlined
      type="number"
      step="any"
      class="col-xs-12 col-md-6 q-pa-md"
      label="Engineering Cost"
      v-model="data.control_measures_cost_engineering"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template
    ></q-input>
  </div>
  <div class="row">
    <q-input
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
      label="Administrative"
      placeholder="(i.e conducted training/orientation)"
      v-model="data.control_measures_administrative"
    />
    <q-input
      outlined
      type="number"
      step="any"
      class="col-xs-12 col-md-6 q-pa-md"
      label="Administrative Cost"
      v-model="data.control_measures_cost_administrative"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template
    ></q-input>
  </div>

  <div class="row">
    <q-input
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
      label="PPE"
      placeholder="(i.e provided (specific) PPE)"
      v-model="data.control_measures_others"
    />
    <q-input
      outlined
      type="number"
      step="any"
      class="col-xs-12 col-md-6 q-pa-md"
      label="PPE Cost"
      v-model="data.control_measures_cost_others"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template
    ></q-input>
  </div>
</template>
