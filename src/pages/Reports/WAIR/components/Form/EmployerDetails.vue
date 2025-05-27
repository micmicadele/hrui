<script setup>
import { toRefs } from "vue";
import { computed } from "vue";

const props = defineProps({
  data: Object,
  title: String,
});

const { data } = toRefs(props);

const totalEmployees = computed(() => {
  let totalMale = +data.value?.no_of_male_employees || 0;
  let totalFemale = +data?.value?.no_of_female_employees || 0;

  return totalMale + totalFemale;
});
</script>
<template>
  <div class="text-body2 text-grey q-ma-sm">{{ title }}</div>
  <div class="row">
    <q-input
      class="col-xs-12 col-md-6 q-pa-md"
      outlined
      v-model="data.establishment"
      label="Establishment"
    />
    <q-input
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="data.address"
      outlined
      label="Address"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.nature_of_business"
      label="Nature of Business"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.name_of_employer"
      label="Name of Employer"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      v-model="data.nationality"
      outlined
      label="Nationality"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="1"
      v-model="data.no_of_male_employees"
      label="No. Of Male Employees"
    >
      <template v-slot:prepend> <q-icon name="male" /> </template
    ></q-input>
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      type="number"
      step="1"
      v-model="data.no_of_female_employees"
      label="No. of Female Employees"
    >
      <template v-slot:prepend> <q-icon name="female" /> </template
    ></q-input>

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      readonly
      v-model="totalEmployees"
      label="Total Number of Employees"
    >
      <template v-slot:prepend> <q-icon name="group" /> </template
    ></q-input>
  </div>
</template>
