<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip
    color="blue"
    size="12px"
    text-color="white"
    v-show="status === 0 || status === null"
  >
    Pending
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 2">
    Approved
  </q-chip>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 3">
    Disapproved
  </q-chip>
</template>
