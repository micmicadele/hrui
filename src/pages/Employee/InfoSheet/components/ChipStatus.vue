<script setup>
defineProps({ status: String });
</script>

<template>
  <q-chip
    color="red"
    size="12px"
    text-color="white"
    v-show="status == 'Inactive'"
  >
    Inactive
  </q-chip>
  <q-chip
    color="green"
    size="12px"
    text-color="white"
    v-show="status == 'Active'"
  >
    Active
  </q-chip>
</template>
