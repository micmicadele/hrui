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
    color="grey"
    size="12px"
    text-color="white"
    v-show="status === 2 || status === 3"
  >
    Not Yet Enrolled
  </q-chip>
</template>
