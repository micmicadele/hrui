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
        {{ content.greeting
        }}<template v-if="content.userName">, {{ content.userName }}</template>
        <q-skeleton
          v-else-if="content.loading"
          type="text"
          width="90px"
          class="inline-block q-ml-sm"
        />
        👋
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
