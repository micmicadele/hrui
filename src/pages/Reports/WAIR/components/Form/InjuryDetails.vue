<script setup>
const props = defineProps({
  data: Object,
  title: String,
});
</script>
<template>
  <div class="text-body2 text-grey q-ma-sm">{{ title }}</div>
</template>
