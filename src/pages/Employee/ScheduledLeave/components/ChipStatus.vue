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
  <q-chip
    color="red"
    size="12px"
    text-color="white"
    v-show="status === 1 || status == '1'"
  >
    Re-Scheduled
  </q-chip>
  <q-chip
    color="green"
    size="12px"
    text-color="white"
    v-show="status === 2 || status == '2'"
  >
    Posted
  </q-chip>
  <q-chip
    color="red"
    size="12px"
    text-color="white"
    v-show="status === 3 || status == '3'"
  >
    Disapproved
  </q-chip>
</template>
