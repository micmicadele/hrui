<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  columnSize: Number,
  customLabel: String,
});

const employees = ref([]);
const utilityStore = useUtilityStore();
const { data, columnSize, customLabel } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

onMounted(async () => {
  employees.value = await getDetails();
});
</script>
<template>
  <q-select
    outlined
    v-bind:class="
      columnSize == 1
        ? 'col-xs-12 col-md-6'
        : columnSize == 2
        ? 'col-xs-12 col-md-4'
        : 'col-12'
    "
    class="q-py-md q-px-md"
    :options="employees"
    :label="customLabel"
    v-model="data.Employee"
    option-label="wname"
    option-value="EmpID"
    emit-value
    map-options
  />
</template>
