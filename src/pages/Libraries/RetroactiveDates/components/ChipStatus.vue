<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 0">
    Approved
  </q-chip>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 1">
    Expired
  </q-chip>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 2">
    Cancelled
  </q-chip>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 3">
    Pending
  </q-chip>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 4">
    Disapproved
  </q-chip>
</template>
