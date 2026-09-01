<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  css: String,
  customLabel: String,
  model: {
    type: String,
    default: "Employee",
  },
});
const options = ref([]);
const employees = ref([]);
const utilityStore = useUtilityStore();
const { data, css, customLabel, model } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getAllEmployees();
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (v) =>
        v.wname?.toLocaleLowerCase().includes(needle) ||
        String(v.EmpID ?? "")
          .toLocaleLowerCase()
          .includes(needle)
    );
  });
};

onMounted(async () => {
  employees.value = await getDetails();
  options.value = await getDetails();
});
</script>
<template>
  <q-select
    use-input
    outlined
    v-bind:class="css"
    class="q-pa-md"
    :options="options"
    hide-selected
    fill-input
    :label="customLabel"
    v-model="data[model]"
    @filter="filterFn"
    option-label="wname"
    option-value="EmpID"
    emit-value
    map-options
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-black"> No results </q-item-section>
      </q-item>
    </template>

    <template v-slot:prepend>
      <q-icon name="assignment_ind" class="cursor-pointer" />
      {{ data[model] ? data[model] : "" }}
    </template>
  </q-select>
</template>
