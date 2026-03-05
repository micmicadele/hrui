<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 1">
    Yes
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 0">
    No
  </q-chip>
</template>
