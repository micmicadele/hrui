<script setup>
import DashboardSectionCard from "./DashboardSectionCard.vue";

defineProps({
  title: {
    type: String,
    default: "Who’s In?",
  },
  people: {
    type: Array,
    default: () => [],
  },
});
</script>

<template>
  <DashboardSectionCard :title="title">
    <q-list>
      <q-item v-for="person in people" :key="person.name">
        <q-item-section avatar>
          <q-avatar>
            <img :src="person.avatar" />
          </q-avatar>
        </q-item-section>

        <q-item-section>
          <q-item-label>{{ person.name }}</q-item-label>
          <q-item-label caption :class="person.statusClass">
            {{ person.status }}
          </q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
  </DashboardSectionCard>
</template>
