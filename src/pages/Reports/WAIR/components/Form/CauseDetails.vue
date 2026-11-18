<script setup>
import { useWAIRStore } from "src/stores/Reports/WAIR/wair-store";
import { onMounted, reactive, toRefs } from "vue";

const props = defineProps({
  data: Object,
  title: String,
});

const { data } = toRefs(props);

const wairStore = useWAIRStore();
const accidentTypes = reactive({
  options: [],
  dump: [],
});

const getDetails = async () => {
  try {
    const types = await wairStore.fetching("accident-types", 0);
    if (types && types.data) {
      accidentTypes.options.splice(
        0,
        accidentTypes.options.length,
        ...types.data.map((item) => ({
          label: item.accident_type,
          value: item.code,
        }))
      );
      accidentTypes.dump = [...accidentTypes.options];
    }
  } catch (e) {
    console.error("Failed to load accident types", e);
  }
};

const filterSearch = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "accident-type":
        accidentTypes.options = accidentTypes.dump.filter(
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
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.agency_involved"
      label="Agency Involved"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.agency_part_involved"
      label="Agency Part Involved"
    />
    <q-select
      use-input
      v-model="data.accident_type"
      :options="accidentTypes.options"
      @filter="
        (val, update, abort) =>
          filterSearch(val, update, abort, 'accident-type')
      "
      label="Accident Type"
      emit-value
      map-options
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
    />
  </div>
  <div class="row">
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.unsafe_condition"
      label="Unsafe mechanical/physical condition"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.unsafe_act"
      label="The Unsafe act"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      v-model="data.contributing_factor"
      label="Contributing factor(s) if any"
    />
  </div>
</template>
