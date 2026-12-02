<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip color="amber" size="12px" text-color="white" v-show="status === 0">
    For Approval
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 1">
    Approved
  </q-chip>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 2">
    Disapproved
  </q-chip>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 3">
    Cancelled
  </q-chip>
</template>
