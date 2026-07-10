<script setup>
const props = defineProps({
  data: Object,
  title: String,
});
const { data } = toRefs(props);
</script>
<template>
  <div class="text-body2 text-grey q-ma-sm">{{ title }}</div>
  <div class="row">
    <q-input class="col-xs-12 col-md-8 q-pa-md" outlined v-model="data.lost_production_materials"
      label="Lost Production Time (Materials)"
      placeholder="Please describe the lost production time due to machinery damage" />
  </div>
</template>
