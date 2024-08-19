<script setup>
defineProps({ percent: Number });
</script>

<template>
  <q-badge
    rounded
    :color="
      percent >= 51 ? 'green' : percent <= 50 && percent >= 20 ? 'orange' : red
    "
    :label="percent > 0 ? percent + '%' : ''"
  />
</template>
