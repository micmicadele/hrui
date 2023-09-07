<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
});

const branches = ref([]);
const utilityStore = useUtilityStore();
const { data } = toRefs(props);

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
    multiple
    class="col-12 q-py-md q-px-md"
    :options="branches"
    label="Select Branch *Leave Blank if National Holiday"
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
