<script setup>
import DashboardSectionCard from "./DashboardSectionCard.vue";

defineProps({
  items: {
    type: Array,
    default: () => [],
  },
});
</script>

<template>
  <DashboardSectionCard
    title="Announcements"
    icon="campaign"
    icon-class="q-mr-sm"
  >
    <q-list separator>
      <q-item v-for="item in items" :key="item.title" clickable v-ripple>
        <q-item-section avatar>
          <q-icon :name="item.icon" />
        </q-item-section>

        <q-item-section>
          <q-item-label>{{ item.title }}</q-item-label>
          <q-item-label caption>{{ item.caption }}</q-item-label>
        </q-item-section>

        <q-item-section side>{{ item.time }}</q-item-section>
      </q-item>
    </q-list>
  </DashboardSectionCard>
</template>
