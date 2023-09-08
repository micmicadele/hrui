<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  department: String,
  columnSize: Number,
});

const departments = ref([]);
const utilityStore = useUtilityStore();
const { department, columnSize } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getDepartments();
  return response;
};

onMounted(async () => {
  departments.value = await getDetails();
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
    :options="departments"
    label="Select Department"
    v-model="department"
    option-label="DeptName"
    option-value="DeptName"
    emit-value
    map-options
  />
</template>
