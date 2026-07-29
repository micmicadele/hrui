<script setup>
defineProps({
  content: {
    type: Object,
    default: () => ({
      greeting: "Good morning",
      userName: "",
      subtitle: "",
      actionLabel: "",
      actionIcon: "",
    }),
  },
});
</script>

<template>
  <div class="row items-center q-mb-lg">
    <div>
      <div class="text-h5 text-weight-medium">
        {{ content.greeting }}, {{ content.userName }} 👋
      </div>
      <div class="text-grey-7">{{ content.subtitle }}</div>
    </div>

    <q-space />

    <q-btn
      v-if="content.actionLabel"
      color="primary"
      :icon="content.actionIcon"
      :label="content.actionLabel"
      unelevated
    />
  </div>
</template>
