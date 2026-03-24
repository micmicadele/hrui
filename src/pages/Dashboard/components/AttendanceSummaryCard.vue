<script setup>
import { computed } from "vue";
import DashboardSectionCard from "./DashboardSectionCard.vue";

const props = defineProps({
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

const timeEntries = computed(() => {
  const multiLogEntries = [
    { label: "Time In", value: props.summary.timeValue1 },
    { label: "Time Out", value: props.summary.timeValue2 },
    { label: "Time In", value: props.summary.timeValue3 },
    { label: "Time Out", value: props.summary.timeValue4 },
  ];

  if (multiLogEntries.some((entry) => entry.value)) {
    return multiLogEntries;
  }

  if (props.summary.timeValue || props.summary.timeCaption) {
    return [
      {
        label: props.summary.timeCaption || "Latest Log",
        value: props.summary.timeValue,
      },
    ];
  }

  return multiLogEntries;
});

const statusToneClass = computed(() => {
  const status = `${props.summary.status || ""}`.toLowerCase();

  if (status === "present" || status === "online") {
    return "attendance-status--positive";
  }

  if (status === "away") {
    return "attendance-status--muted";
  }

  return "attendance-status--neutral";
});

const statusLabel = computed(() => props.summary.status || "No Logs");
</script>

<template>
  <DashboardSectionCard
    title="Attendance"
    icon="schedule"
    icon-class="text-primary q-mr-sm"
  >
    <div class="attendance-summary">
      <div
        class="attendance-summary__top row items-start justify-between q-col-gutter-sm"
      >
        <div class="col">
          <div class="text-overline text-grey-7">
            {{ summary.timeLabel || "Today" }}
          </div>
          <div class="attendance-summary__headline">Daily Time Record</div>
        </div>

        <div class="col-auto">
          <q-badge
            rounded
            class="attendance-status"
            :class="statusToneClass"
            :label="statusLabel"
          />
        </div>
      </div>

      <div class="attendance-grid">
        <div
          v-for="entry in timeEntries"
          :key="entry.label"
          class="attendance-tile"
        >
          <div class="attendance-tile__value">
            {{ entry.value || "--" }}
          </div>
          <div class="attendance-tile__label">
            {{ entry.label }}
          </div>
        </div>
      </div>
    </div>
  </DashboardSectionCard>
</template>

<style scoped>
.attendance-summary {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.attendance-summary__headline {
  font-size: 1rem;
  font-weight: 600;
  color: #243246;
}

.attendance-status {
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.attendance-status--positive {
  background: #e7f6ec;
  color: #177245;
}

.attendance-status--muted {
  background: #f1f3f5;
  color: #687385;
}

.attendance-status--neutral {
  background: #eef3ff;
  color: #335caa;
}

.attendance-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 0.75rem;
}

.attendance-tile {
  padding: 0.9rem 0.75rem;
  border: 1px solid #e6ebf2;
  border-radius: 14px;
  background: linear-gradient(180deg, #ffffff 0%, #f7faff 100%);
  text-align: center;
}

.attendance-tile__value {
  font-size: 1.05rem;
  font-weight: 700;
  color: #1f2a37;
}

.attendance-tile__label {
  margin-top: 0.25rem;
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.attendance-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.75rem;
}

.attendance-meta__item {
  padding: 0.85rem 0.9rem;
  border-radius: 12px;
  background: #f8fafc;
}

.attendance-meta__label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #7b8794;
}

.attendance-meta__value {
  margin-top: 0.2rem;
  font-size: 0.92rem;
  font-weight: 600;
  color: #243246;
  word-break: break-word;
}

@media (max-width: 599px) {
  .attendance-tile {
    padding: 0.8rem 0.65rem;
  }

  .attendance-tile__value {
    font-size: 0.98rem;
  }
}
</style>
