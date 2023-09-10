<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip
    color="gray"
    size="12px"
    text-color="white"
    v-show="status == 'NO STATUS'"
  >
    NO STATUS
  </q-chip>
</template>
