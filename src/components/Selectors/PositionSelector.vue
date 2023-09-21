<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  position: String,
  columnSize: Number,
});

const positions = ref([]);
const utilityStore = useUtilityStore();
const { position, columnSize } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getPositions();
  return response;
};

onMounted(async () => {
  positions.value = await getDetails();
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
    :options="positions"
    label="Select Position"
    v-model="position"
    option-label="Positn"
    option-value="Positn"
    emit-value
    map-options
  />
</template>
