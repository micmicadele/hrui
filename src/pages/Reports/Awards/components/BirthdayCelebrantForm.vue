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
      :options="paymonth"
      v-model="data.month"
      label="Month"
      option-label="Month"
      option-value="Code"
      emit-value
      map-options
    />
  </div>
</template>
