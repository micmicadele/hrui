<script setup>
defineProps({ type: Number });
</script>

<template>
  <q-chip color="blue" size="12px" text-color="white" v-show="type === 1">
    Zoom
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="type === 2">
    Face to Face
  </q-chip>
</template>
