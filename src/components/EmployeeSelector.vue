<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
});

const employees = ref([]);
const utilityStore = useUtilityStore();
const { data } = toRefs(props);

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
    multiple
    class="col-12 q-py-md q-px-md"
    :options="employees"
    label="Select Employee"
    v-model="data.Branch"
    option-label="wname"
    option-value="EmpID"
    emit-value
    map-options
  >
    <template v-if="data.employees" v-slot:append>
      <q-icon
        name="cancel"
        @click.stop.prevent="data.employees = null"
        class="cursor-pointer"
      /> </template
  ></q-select>
</template>
