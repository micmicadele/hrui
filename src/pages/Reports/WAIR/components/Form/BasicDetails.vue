<script setup>
import { toRefs, reactive, onMounted } from "vue";
import { useQuasar } from "quasar";
import { useWAIRStore } from "src/stores/Reports/WAIR/wair-store";

const props = defineProps({
  data: Object,
  title: String,
});

const wairStore = useWAIRStore();
const { data } = toRefs(props);
const $q = useQuasar();
const emp = reactive({
  options: [],
  dump: [],
});

const getDetails = async () => {
  const personnelsResult = await wairStore.fetching("employees");
  if (personnelsResult && personnelsResult.data) {
    emp.dump = personnelsResult.data.map((item) => ({
      label: item.label,
      value: item.label,
      ...item,
    }));
    emp.options.splice(
      0,
      emp.options.length,
      ...personnelsResult.data.map((item) => ({
        label: item.label,
        value: item.label,
      }))
    );
  }
};

const filterSearch = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "emp":
        emp.options = emp.dump.filter(
          (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
    }
  });
};

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <div class="text-body2 text-grey q-ma-sm">{{ title }}</div>
  <div class="row">
    <q-input
      list="employees"
      id="safety-officer"
      name="safety_officer"
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.safety_officer"
      label="Safety Officer"
    />

    <!-- <q-select
      use-input
      v-model="data.safety_officer"
      :options="emp.options"
      @filter="(val, update, abort) => filterSearch(val, update, abort, 'emp')"
      label="Safety Officer"
      emit-value
      map-options
      outlined
      class="col-xs-12 col-md-4 q-pa-md"
      clearable
    /> -->

    <q-input
      list="employees"
      id="representative"
      name="representative"
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.representative"
      label="Representative"
    />

    <datalist id="employees">
      <option
        v-for="employee in emp.options"
        :key="employee.value"
        :value="employee.label"
      ></option>
    </datalist>

    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      type="date"
      outlined
      v-model="data.date_of_incident"
      label="Date of Incident *"
      :rules="[v => !!v || 'Date of Incident is required']"
    />
  </div>
</template>
