<script setup>
import DashboardOverview from "./components/DashboardOverview.vue";
import { employeeDashboardContent } from "./constants/content";
</script>

<template>
  <DashboardOverview :content="employeeDashboardContent" />
</template>
