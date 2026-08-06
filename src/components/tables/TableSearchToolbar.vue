<script setup>
import { computed } from "vue";

const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  title: {
    type: String,
    default: "",
  },
  placeholder: {
    type: String,
    default: "Search",
  },
  inputClass: {
    type: String,
    default: "col-xs-12 col-md-2 q-mr-md",
  },
  appearance: {
    type: String,
    default: "borderless",
    validator: (value) =>
      ["borderless", "outlined", "filled", "standout"].includes(value),
  },
});

const emit = defineEmits(["update:modelValue"]);

const appearanceProps = computed(() => ({
  borderless: props.appearance === "borderless",
  outlined: props.appearance === "outlined",
  filled: props.appearance === "filled",
  standout: props.appearance === "standout",
}));

const updateValue = (value) => {
  emit("update:modelValue", value);
};
</script>

<template>
  <div class="row items-center full-width">
    <h5 v-if="title" class="q-my-none">{{ title }}</h5>
    <slot name="actions" />
    <q-space />
    <q-input
      :model-value="modelValue"
      dense
      debounce="300"
      :class="inputClass"
      :placeholder="placeholder"
      v-bind="appearanceProps"
      @update:model-value="updateValue"
    >
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>
  </div>
</template>
