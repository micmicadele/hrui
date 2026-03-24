<script setup>
import DashboardSectionCard from "./DashboardSectionCard.vue";

defineProps({
  summary: {
    type: Object,
    default: () => ({
      timeLabel: "Today",
      timeValue: "",
      timeCaption: "",
      status: "",
      shift: "",
      restDays: "",
    }),
  },
});
</script>

<template>
  <DashboardSectionCard
    title="Attendance"
    icon="schedule"
    icon-class="text-primary q-mr-sm"
  >
    <div class="text-grey-7 text-caption">{{ summary.timeLabel }}</div>
    <div class="text-h6">{{ summary.timeValue }}</div>
    <div class="text-grey-7">{{ summary.timeCaption }}</div>

    <q-separator spaced />

    <div class="row justify-between text-grey-8">
      <div>
        <div class="text-caption">Status</div>
        <div class="text-positive text-weight-medium">{{ summary.status }}</div>
      </div>

      <div>
        <div class="text-caption">Shift</div>
        <div>{{ summary.shift }}</div>
      </div>

      <div>
        <div class="text-caption">Rest Day(s)</div>
        <div>{{ summary.restDays }}</div>
      </div>
    </div>
  </DashboardSectionCard>
</template>
