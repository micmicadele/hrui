<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  isRange: Boolean,
  columnSize: Number,
});

const branches = ref([]);
const utilityStore = useUtilityStore();
const { data, isRange, columnSize } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getAllBranches();
  return response;
};

onMounted(async () => {
  branches.value = await getDetails();
});
</script>
<template>
  <q-select
    outlined
    :multiple="isRange"
    v-bind:class="
      columnSize == 1
        ? 'col-xs-12 col-md-6'
        : columnSize == 2
        ? 'col-xs-12 col-md-4'
        : 'col-12'
    "
    class="q-py-md q-px-md"
    :options="branches"
    label="Select Branch"
    v-model="data.Branches"
    option-label="brloc"
    option-value="brloc"
    emit-value
    map-options
  >
    <template v-if="data.Branches" v-slot:append>
      <q-icon
        name="cancel"
        @click.stop.prevent="data.Branches = null"
        class="cursor-pointer"
      /> </template
  ></q-select>
</template>
