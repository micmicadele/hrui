<script setup>
import { computed } from "vue";

const props = defineProps({
  actions: {
    type: Array,
    default: () => [],
  },
  tooltipClass: {
    type: String,
    default: "bg-grey-9 text-white",
  },
  tooltipOffset: {
    type: Array,
    default: () => [5, 5],
  },
});

const emit = defineEmits(["action"]);

const visibleActions = computed(() =>
  props.actions.filter((action) => action?.show !== false)
);

const emitAction = (action) => {
  emit("action", action.key, action);
};
</script>

<template>
  <q-btn
    v-for="action in visibleActions"
    :key="action.key ?? action.icon"
    dense
    round
    flat
    :align="action.align ?? 'center'"
    :color="action.color"
    :disable="Boolean(action.disable)"
    :icon="action.icon"
    @click="emitAction(action)"
  >
    <q-tooltip
      v-if="action.tooltip"
      :content-class="tooltipClass"
      :offset="tooltipOffset"
    >
      {{ action.tooltip }}
    </q-tooltip>
  </q-btn>
</template>
