<script setup>
import { computed } from "vue";
import { truncateData } from "src/hooks/dataManipulation";

const props = defineProps({
  cellProps: {
    type: Object,
    default: null,
  },
  text: {
    type: [String, Number],
    default: "",
  },
  maxLength: {
    type: Number,
    default: 30,
  },
  fallback: {
    type: String,
    default: "",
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

const normalizedText = computed(() =>
  props.text === null || props.text === undefined ? "" : String(props.text)
);

const displayText = computed(() =>
  normalizedText.value
    ? truncateData(normalizedText.value, props.maxLength)
    : props.fallback
);
</script>

<template>
  <q-td :props="cellProps">
    {{ displayText }}
    <q-tooltip
      v-if="normalizedText"
      :content-class="tooltipClass"
      :offset="tooltipOffset"
    >
      {{ normalizedText }}
    </q-tooltip>
  </q-td>
</template>
