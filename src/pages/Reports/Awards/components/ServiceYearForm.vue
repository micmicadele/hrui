<script setup>
import { toRefs } from "vue";
import { paymonth } from "../constants/constants";
const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>
<template>
  <div class="row">
    <q-select
      outlined
      class="col-12 q-pa-md"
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
