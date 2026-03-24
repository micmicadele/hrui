<script setup>
import DashboardOverview from "./components/DashboardOverview.vue";
import { hrDashboardContent } from "./constants/content";
</script>

<template>
  <DashboardOverview :content="hrDashboardContent" />
</template>
