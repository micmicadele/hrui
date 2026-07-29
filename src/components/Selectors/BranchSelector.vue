<script setup>
import { toRefs } from "vue";
import { reactive, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  isRange: Boolean,
  css: String,
  model: {
    type: String,
    default: "Branches",
  },
});

const branches = ref([]);
const options = ref([]);

const utilityStore = useUtilityStore();
const { data, isRange, css, model } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getAllBranches("all");

  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    branches.value = options.value.filter(
      (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  branches.value = await getDetails();
  options.value = await branches.value;
});
</script>
<template>
  <q-select
    outlined
    use-chips
    use-input
    fill-input
    emit-value
    map-options
    stack-label
    hide-selected
    :multiple="isRange"
    v-bind:class="css"
    @filter="filterFn"
    :options="branches"
    label="Select Branch"
    v-model="data[model]"
    option-label="brloc"
    option-value="brloc"
  >
    <template v-if="data[model]" v-slot:append>
      <q-icon
        name="cancel"
        @click.stop.prevent="data[model] = null"
        class="cursor-pointer"
      />
    </template>

    <template v-slot:prepend>
      <q-icon name="location_on" class="cursor-pointer" />
    </template>
  </q-select>
</template>
