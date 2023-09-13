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
    Pending
  </q-chip>
  <q-chip color="blue" size="12px" text-color="white" v-show="status === 1">
    Cancelled
  </q-chip>
  <q-chip color="indigo" size="12px" text-color="white" v-show="status === 2">
    Disapproved
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 3">
    Approved
  </q-chip>
</template>
