<script setup>
import { toRefs, ref, onMounted } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
});

//
const { data } = toRefs(props);

const branches = ref([]);

const utilityStore = useUtilityStore();

const getBranches = async () => {
  const response = await utilityStore.getAllBranches("all");
  return response;
};

onMounted(async () => {
  branches.value = await getBranches();
});
</script>
<template>
  <div class="row">
    <q-select
      outlined
      class="col-xs-12 col-md-4 q-pa-md"
      :options="branches"
      label="Select Division"
      v-model="data.brcode"
      option-label="brloc"
      option-value="brcode"
      emit-value
      map-options
    />
    <q-select
      outlined
      class="col-xs-12 col-md-4 q-pa-md"
      :options="[
        { label: '1st Quarter', value: 1 },
        { label: '2nd Quarter', value: 2 },
        { label: '3rd Quarter', value: 3 },
        { label: '4th Quarter', value: 4 },
      ]"
      v-model="data.quarter"
      label="Quarter"
      option-label="label"
      option-value="value"
      emit-value
      map-options
    />

    <q-select
      outlined
      class="col-xs-12 col-md-4 q-pa-md"
      :options="[
        { label: +data.year - 1, value: +data.year - 1 },
        { label: +data.year, value: +data.year },
        { label: +data.year + 1, value: +data.year + 1 },
      ]"
      v-model="data.year"
      label="Year"
      option-label="label"
      option-value="value"
      emit-value
      map-options
    />
  </div>
</template>
