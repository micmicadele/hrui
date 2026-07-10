<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  css: String,
});

const trainors = ref([]);
const options = ref([]);

const utilityStore = useUtilityStore();
const { data, css } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getTrainors();
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    trainors.value = options.value.filter(
      (v) => v.trainor_name.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  trainors.value = await getDetails();
  options.value = await trainors.value;
});
</script>
<template>
  <q-select
    outlined
    use-input
    fill-input
    hide-selected
    v-bind:class="css"
    class="q-pa-md"
    :options="trainors"
    label="Select Trainor"
    v-model="data.Trainor"
    option-label="trainor_name"
    option-value="id"
    @filter="filterFn"
    emit-value
    map-options
  />
</template>
