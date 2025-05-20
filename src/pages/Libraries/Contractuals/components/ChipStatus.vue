<script setup>
defineProps({ status: String });
</script>

<template>
  <q-chip
    color="green"
    size="12px"
    text-color="white"
    v-show="status === 'sec' || status === 'SEC'"
  >
    SEC
  </q-chip>
  <q-chip
    color="primary"
    size="12px"
    text-color="white"
    v-show="status === 'fav' || status === 'FAV'"
  >
    FAV
  </q-chip>
</template>
