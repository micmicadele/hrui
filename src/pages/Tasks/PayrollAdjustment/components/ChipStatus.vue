<script setup>
defineProps({ status: Number });
</script>

<template>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 0">
    For BM/Supervisor Approval
  </q-chip>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 1">
    For HR Approval
  </q-chip>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 2">
    For ERM Approval
  </q-chip>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 3">
    For RSD Approval
  </q-chip>
  <q-chip color="orange" size="12px" text-color="white" v-show="status === 4">
    For MCT Approval
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 5">
    Approved
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 6">
    Posted
  </q-chip>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 7">
    Disapproved
  </q-chip>
  <q-chip color="green" size="12px" text-color="white" v-show="status === 8">
    Already Posted
  </q-chip>
  <q-chip color="red" size="12px" text-color="white" v-show="status === 9">
    Cancelled
  </q-chip>
</template>
