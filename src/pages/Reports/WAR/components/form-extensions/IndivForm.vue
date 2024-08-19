<script setup>
import { toRefs, watch, ref } from "vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>
<template>
  <EmployeeSelector
    :data="data"
    :css="'col-xs-12 col-md-6'"
    :customLabel="'Employee'"
  />
</template>
