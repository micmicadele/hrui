<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 0">
    No Contact Yet
  </q-chip>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 1">
    Contacted - No Response
  </q-chip>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 2">
    Leave in progress (For Filing)
  </q-chip>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 3">
    AWOL Candidate
  </q-chip>
</template>
