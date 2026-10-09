<script setup>
defineProps({
  status: Number,
  bsalary: [Number, String],
});
</script>

<template>
  <q-chip
    color="orange"
    size="12px"
    text-color="white"
    v-show="status === 0 || status === null"
  >
    Pending Verification
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 1">
    Enrolled
  </q-chip>
  <q-chip
    color="grey-9"
    size="12px"
    text-color="white"
    v-show="status === 2"
  >
    Not Yet Enrolled
  </q-chip>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 3">
    Cancelled
  </q-chip>
  <q-chip color="indigo" size="12px" text-color="white" v-show="status === 4">
    Disapproved
  </q-chip>
</template>
