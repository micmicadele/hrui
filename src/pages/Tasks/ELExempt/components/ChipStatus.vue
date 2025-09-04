<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip color="gray" size="12px" text-color="black" v-show="status === 0">
    Pending
  </q-chip>
  <q-chip color="red" size="12px" text-color="black" v-show="status === 2">
    Cancelled
  </q-chip>
  <q-chip color="green" size="12px" text-color="black" v-show="status === 3">
    Posted
  </q-chip>
</template>
