<script setup>
import DashboardSectionCard from "./DashboardSectionCard.vue";

defineProps({
  items: {
    type: Array,
    default: () => [],
  },
});

const color = (value) => {
  if (typeof value === "string" && value) {
    return value;
  }

  const progress = Number(value);

  if (Number.isNaN(progress)) {
    return "grey-5";
  }

  if (progress >= 0.7 && progress <= 1) {
    return "green";
  }

  if (progress >= 0.4 && progress <= 0.69) {
    return "orange";
  }

  if (progress >= 0.0 && progress <= 0.39) {
    return "red";
  }

  return "grey-5";
};

const ReverseColor = (value) => {
  if (typeof value === "string" && value) {
    return value;
  }

  const progress = Number(value);

  if (Number.isNaN(progress)) {
    return "grey-5";
  }

  if (progress >= 0.7 && progress <= 1) {
    return "red";
  }

  if (progress >= 0.4 && progress <= 0.69) {
    return "orange";
  }

  if (progress >= 0.0 && progress <= 0.39) {
    return "green";
  }

  return "grey-5";
};
</script>

<template>
  <DashboardSectionCard
    title="Leave Balance"
    icon="event_note"
    icon-class="text-indigo q-mr-sm"
  >
    <template v-for="(item, index) in items" :key="item.label">
      <div class="row justify-between q-mb-sm">
        <div>{{ item.label }}</div>
        <div class="text-weight-medium">
          {{
            item.type == "el"
              ? `${item.used} / 5`
              : `${item.used} / ${item.value}`
          }}
          days
          {{
            item.used - 5 > 0
              ? item.type == "el"
                ? `(${item.used - 5} Un-paid)`
                : ""
              : ""
          }}
        </div>
      </div>

      <q-linear-progress
        :value="item.progress"
        :color="
          item.type == 'el'
            ? ReverseColor(item.color ?? item.progress)
            : color(item.color ?? item.progress)
        "
      />

      <div v-if="index < items.length - 1" class="q-mt-md" />
    </template>
  </DashboardSectionCard>
</template>
