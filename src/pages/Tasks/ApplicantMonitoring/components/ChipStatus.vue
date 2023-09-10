<script setup>
defineProps({ status: String });
</script>

<template>
  <q-chip color="grey" size="12px" text-color="white" v-show="status == null">
    NO STATUS
  </q-chip>
  <q-chip
    color="green"
    size="12px"
    text-color="white"
    v-show="status === 'Hired'"
  >
    {{ status }}
  </q-chip>
  <q-chip
    color="warning"
    size="12px"
    text-color="white"
    v-show="
      status === 'HR Interview Not Qualified' ||
      status === 'Dept Head Interview Not Qualified'
    "
  >
    {{ status }}
  </q-chip>
  <q-chip
    color="negative"
    size="12px"
    text-color="white"
    v-show="status === 'Investigation W/Findings'"
  >
    {{ status }}
  </q-chip>
  <q-chip
    color="indigo-14"
    size="12px"
    text-color="white"
    v-show="
      status !== 'Investigation W/Findings' &&
      status !== 'HR Interview Not Qualified' &&
      status !== 'Dept Head Interview Not Qualified' &&
      status !== 'Hired' &&
      status !== null
    "
  >
    {{ status }}
  </q-chip>
</template>
