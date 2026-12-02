<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store";

const props = defineProps({
  data: Object,
});
const options = ref([]);
const employees = ref([]);
const suspensionEntryStore = useSuspensionEntryStore();
const { data } = toRefs(props);

const getDetails = async () => {
  const response = await suspensionEntryStore.getEmployeesWithViolations();
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (v) => v.name.toLocaleLowerCase().indexOf(needle) > -1,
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
    class="col-xs-12 col-md-6 q-py-md q-px-md"
    :options="options"
    hide-selected
    fill-input
    label="Employees with suspension."
    v-model="data.EmpID"
    @filter="filterFn"
    option-label="name"
    option-value="EmpID"
    emit-value
    map-options
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-black"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>
