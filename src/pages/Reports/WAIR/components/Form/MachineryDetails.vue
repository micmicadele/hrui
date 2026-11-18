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
      class="col-xs-12 col-md-8 q-pa-md"
      outlined
      v-model="data.damage_on_machinery"
      label="Damage to Machinery and Tools"
      placeholder="Please describe all damages to machinery and tools"
    />

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="any"
      v-model="data.cost_of_repair"
      label="Repair/Replacement Cost (Machinery and Tools)"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template
    ></q-input>
  </div>

  <div class="row">
    <q-input
      class="col-xs-12 col-md-8 q-pa-md"
      outlined
      v-model="data.lost_production"
      label="Lost Production Time (Machinery and Tools)"
      placeholder="Please describe the lost production time due to machinery damage"
    />

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="any"
      v-model="data.lost_production_cost"
      label="Lost Production Cost (Machinery and Tools)"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template
    ></q-input>
  </div>

  <div class="row">
    <q-input
      class="col-xs-12 col-md-8 q-pa-md"
      outlined
      v-model="data.damage_to_materials"
      label="Damage to Materials"
      placeholder="Please describe any damage to materials"
    />

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="any"
      v-model="data.cost_of_materials"
      label="Repair/Replacement Cost (Materials)"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template
    ></q-input>
  </div>

  <div class="row">
    <q-input
      class="col-xs-12 col-md-8 q-pa-md"
      outlined
      v-model="data.lost_production_materials"
      label="Lost Production Time (Materials)"
      placeholder="Please describe the lost production time due to machinery damage"
    />

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="any"
      v-model="data.lost_production_materials_cost"
      label="Lost Production Cost (Materials)"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template
    ></q-input>
  </div>

  <!-- EQUIPMENT -->

  <div class="row">
    <q-input
      class="col-xs-12 col-md-8 q-pa-md"
      outlined
      v-model="data.damage_to_equipment"
      label="Damage to Equipment"
      placeholder="Please describe any damage to materials"
    />

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="any"
      v-model="data.cost_of_equipment"
      label="Repair/Replacement Cost (Equipment)"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template
    ></q-input>
  </div>

  <div class="row">
    <q-input
      class="col-xs-12 col-md-8 q-pa-md"
      outlined
      v-model="data.lost_production_equipment"
      label="Lost Production Time (Equipment)"
      placeholder="Please describe the lost production time due to machinery damage"
    />

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="any"
      v-model="data.lost_production_equipment_cost"
      label="Lost Production Cost (Equipment)"
    >
      <template v-slot:prepend> <q-icon name="payments" /></template
    ></q-input>
  </div>
</template>
