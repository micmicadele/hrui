<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  css: String,
  disabled: Boolean,
});

const departments = ref([]);
const options = ref([]);

const utilityStore = useUtilityStore();
const { data, css, disabled = false } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getDepartments();
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    departments.value = options.value.filter(
      (v) => v.DeptName.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  departments.value = await getDetails();
  options.value = await departments.value;
});
</script>
<template>
  <q-select
    outlined
    :disable="disabled"
    use-input
    fill-input
    hide-selected
    clearable
    v-bind:class="css"
    class="q-pa-md"
    :options="departments"
    label="Select Department"
    v-model="data.Department"
    option-label="DeptName"
    option-value="DeptName"
    @filter="filterFn"
    emit-value
    map-options
  />
</template>
