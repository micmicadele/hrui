<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip
    color="orange"
    size="12px"
    text-color="white"
    v-show="status === 'Inactive'"
  >
    Inactive
  </q-chip>

  <q-chip
    color="green"
    size="12px"
    text-color="white"
    v-show="status === 'Active'"
  >
    Active
  </q-chip>
</template>
