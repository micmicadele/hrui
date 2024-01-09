<script setup>
defineProps({ status: Number, interview_status: Number });
</script>

<template>
  <q-chip
    color="orange"
    size="12px"
    text-color="white"
    v-show="
      (status === 0 || status === null) &&
      (interview_status === null || interview_status === 0)
    "
  >
    Pending
  </q-chip>
  <q-chip
    color="blue"
    size="12px"
    text-color="white"
    v-show="
      (status === 0 || status === null) &&
      (interview_status === 1 || interview_status === 2)
    "
  >
    For Interview
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 1">
    Done
  </q-chip>
</template>
