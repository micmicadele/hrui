<script setup>
import { computed } from "vue";

const props = defineProps({
  className: {
    type: String,
    default: "",
  },
  dense: Boolean,
  disable: Boolean,
  label: {
    type: String,
    default: "",
  },
  modelValue: {
    type: String,
    default: "",
  },
  rules: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["blur", "update:modelValue"]);

const timeValue = computed({
  get: () => props.modelValue ?? "",
  set: (value) => emit("update:modelValue", value),
});
</script>

<template>
  <q-input
    outlined
    mask="##:##"
    :class="className"
    :dense="dense"
    :disable="disable"
    :label="label"
    :rules="rules"
    v-model="timeValue"
    @blur="emit('blur')"
  >
    <template #append>
      <q-icon name="access_time" class="cursor-pointer">
        <q-popup-proxy cover transition-show="scale" transition-hide="scale">
          <q-time v-model="timeValue">
            <div class="row items-center justify-end">
              <q-btn v-close-popup label="Close" color="primary" flat />
            </div>
          </q-time>
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>
