<script setup>
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import DepartmentSelector from "src/components/Selectors/DepartmentSelector.vue";
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>
<template>
  <BranchSelector
    :data="data"
    :isRange="false"
    :css="'col-xs-12 col-md-4 q-pa-md'"
  />
  <DepartmentSelector :data="data" :css="'col-xs-12 col-md-4'" />
</template>
