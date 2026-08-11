<script setup>
import DashboardGreeting from "./DashboardGreeting.vue";
import AttendanceSummaryCard from "./AttendanceSummaryCard.vue";
import LeaveBalanceCard from "./LeaveBalanceCard.vue";
import QuickActionsCard from "./QuickActionsCard.vue";
import PresenceCard from "./PresenceCard.vue";
import PerformanceComparisonCard from "./PerformanceComparisonCard.vue";
import { SessionStorage } from "quasar";

const allowedPerformanceComparisonEmployeeIds = ["350", "1749"];
const canViewPerformanceComparison = allowedPerformanceComparisonEmployeeIds.includes(
  String(SessionStorage.getItem("auth-store"))
);

defineProps({
  content: {
    type: Object,
    default: () => ({
      greeting: {},
      attendance: {},
      leaveBalances: [],
      quickActions: [],
      announcements: [],
      onlinePeople: [],
    }),
  },
});
</script>

<template>
  <DashboardGreeting :content="content.greeting" />

  <div class="row q-col-gutter-md">
    <div class="col-12 col-md-4">
      <AttendanceSummaryCard :summary="content.attendance" />
    </div>

    <div class="col-12 col-md-4">
      <LeaveBalanceCard :items="content.leaveBalances" />
    </div>

    <div class="col-12 col-md-4">
      <QuickActionsCard :actions="content.quickActions" />
    </div>

    <div class="col-12 col-md-8">
      <div v-if="canViewPerformanceComparison" class="performance-row-card">
        <PerformanceComparisonCard />
      </div>
    </div>

    <div class="col-12 col-md-4">
      <PresenceCard :people="content.onlinePeople" />
    </div>
  </div>

</template>

<style scoped>
.performance-row-card {
  max-width: 420px;
}
</style>
