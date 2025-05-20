<script setup>
const props = defineProps({
  data: Object,
  title: String,
});
</script>
<template>
  <div class="text-body2 text-grey q-ma-sm">{{ title }}</div>
  <div class="row">
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      label="Establishment"
    />
    <q-input class="col-xs-12 col-md-4 q-pa-md" outlined label="Address" />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      label="Nature of Business"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      label="Name of Employer"
    />
    <q-input class="col-xs-12 col-md-4 q-pa-md" outlined label="Nationality" />

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      label="No. Of Male Employees"
    >
      <template v-slot:prepend> <q-icon name="male" /> </template
    ></q-input>
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      label="No. of Female Employees"
    >
      <template v-slot:prepend> <q-icon name="female" /> </template
    ></q-input>

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      label="Total Number of Employees"
    />
  </div>
</template>
