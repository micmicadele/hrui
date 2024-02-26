<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip
    color="orange"
    size="12px"
    text-color="white"
    v-show="status === 0 || status === null"
  >
    Pending for Approval
  </q-chip>

  <q-chip color="green" size="12px" text-color="white" v-show="status === 1">
    Done
  </q-chip>
</template>
