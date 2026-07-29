<script setup>
import { computed } from "vue";

const props = defineProps({
  modelValue: {
    type: [Number, String],
    default: () => new Date().getFullYear(),
  },
  label: {
    type: String,
    default: "Filter by Year",
  },
  className: {
    type: String,
    default: "col-2 q-pr-xl",
  },
  appearance: {
    type: String,
    default: "borderless",
    validator: (value) =>
      ["borderless", "outlined", "filled", "standout"].includes(value),
  },
  rangeBefore: {
    type: Number,
    default: 1,
  },
  rangeAfter: {
    type: Number,
    default: 1,
  },
  appendIcon: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue"]);

const appearanceProps = computed(() => ({
  borderless: props.appearance === "borderless",
  outlined: props.appearance === "outlined",
  filled: props.appearance === "filled",
  standout: props.appearance === "standout",
}));

const currentYear = computed(() => {
  const normalizedYear = Number(props.modelValue);

  return Number.isNaN(normalizedYear)
    ? new Date().getFullYear()
    : normalizedYear;
});

const yearOptions = computed(() => {
  const startYear = currentYear.value - props.rangeBefore;
  const totalYears = props.rangeBefore + props.rangeAfter + 1;

  return Array.from({ length: totalYears }, (_, index) => {
    const value = startYear + index;

    return {
      label: value,
      value,
    };
  });
});

const updateValue = (value) => {
  emit("update:modelValue", value);
};
</script>

<template>
  <q-select
    outlined
    :model-value="modelValue"
    dense
    :class="className"
    :options="yearOptions"
    :label="label"
    option-label="label"
    option-value="value"
    emit-value
    map-options
    v-bind="appearanceProps"
    @update:model-value="updateValue"
  >
    <template v-if="appendIcon" #append>
      <q-icon :name="appendIcon" />
    </template>
  </q-select>
</template>
