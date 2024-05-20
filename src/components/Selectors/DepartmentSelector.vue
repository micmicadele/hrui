<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  css: String,
});

const departments = ref([]);
const utilityStore = useUtilityStore();
const { data, css } = toRefs(props);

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
    v-bind:class="css"
    class="q-pa-md"
    :options="departments"
    label="Select Department"
    v-model="data.Department"
    option-label="DeptName"
    option-value="DeptName"
    emit-value
    map-options
  />
</template>
