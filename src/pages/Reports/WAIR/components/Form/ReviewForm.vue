<script setup>
import { toRefs } from "vue";
import EmployerDetails from "./EmployerDetails.vue";
import PersonsInvolved from "./PersonsInvolved.vue";
import CauseDetails from "./CauseDetails.vue";
import PreventiveMeasures from "./PreventiveMeasures.vue";
import ManpowerDetails from "./ManpowerDetails.vue";
import MachineryDetails from "./MachineryDetails.vue";
import BasicDetails from "./BasicDetails.vue";

const props = defineProps({
  data: Object,
  title: String,
});

const { data } = toRefs(props);
</script>
<template>
  <BasicDetails :data="data" :title="'Basic Details'" />
  <q-separator />
  <EmployerDetails :data="data" :title="'Employer Details'" />
  <q-separator />
  <PersonsInvolved :data="data" :title="'Persons Involved'" />
  <q-separator />
  <CauseDetails :data="data" :title="'Cause Details'" />
  <q-separator />
  <PreventiveMeasures :data="data" :title="'Preventive Measures'" />
  <q-separator />
  <ManpowerDetails :data="data" :title="'Manpower Details'" />
  <q-separator />
  <MachineryDetails :data="data" :title="'Machinery Details'" />
</template>
