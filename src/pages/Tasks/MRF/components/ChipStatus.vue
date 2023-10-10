<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip color="amber" size="12px" text-color="white" v-show="status === 5">
    For Approval
  </q-chip>
  <q-chip
    color="orange"
    size="12px"
    text-color="white"
    v-show="status === 0 || status === null"
  >
    For Sourcing
  </q-chip>
  <q-chip color="blue" size="12px" text-color="white" v-show="status === 1">
    For Interview
  </q-chip>
  <q-chip color="indigo" size="12px" text-color="white" v-show="status === 2">
    For Pool
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 3">
    Pre - Employment
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 4">
    Hired
  </q-chip>
</template>
