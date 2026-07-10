<script setup>
defineProps({
  title: {
    type: String,
    default: "",
  },
  icon: {
    type: String,
    default: "",
  },
  iconClass: {
    type: String,
    default: "",
  },
});
</script>

<template>
  <q-card class="portal-card">
    <q-card-section v-if="title" class="row items-center">
      <q-icon v-if="icon" :name="icon" size="28px" :class="iconClass" />
      <div class="text-subtitle1 text-weight-medium">{{ title }}</div>
    </q-card-section>

    <q-separator v-if="title" />

    <q-card-section>
      <slot />
    </q-card-section>
  </q-card>
</template>

<style scoped>
.portal-card {
  border-radius: 12px;
}
</style>
