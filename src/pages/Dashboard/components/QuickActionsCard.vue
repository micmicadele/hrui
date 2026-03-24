<script setup>
import { useRouter } from "vue-router";
import DashboardSectionCard from "./DashboardSectionCard.vue";

defineProps({
  actions: {
    type: Array,
    default: () => [],
  },
});

const router = useRouter();

const goToAction = (action) => {
  if (!action?.routeName) {
    return;
  }

  router.push({ name: action.routeName });
};
</script>

<template>
  <DashboardSectionCard title="Quick Actions">
    <div class="row q-col-gutter-sm justify-center">
      <div
        v-for="action in actions"
        :key="action.label"
        class="col-xs-12 col-md-6"
      >
        <q-btn
          :icon="action.icon"
          :label="action.label"
          flat
          class="full-width"
          :disable="!action.routeName"
          @click="goToAction(action)"
        />
      </div>
    </div>
  </DashboardSectionCard>
</template>
