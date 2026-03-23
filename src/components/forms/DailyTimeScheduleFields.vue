<script setup>
import { computed } from "vue";

const props = defineProps({
  dayLabel: String,
  modelValue: Object,
});

const emit = defineEmits(["update:modelValue"]);

const updateField = (field, value) => {
  emit("update:modelValue", {
    ...props.modelValue,
    [field]: value,
  });
};

const fieldModels = {
  timeIn1: computed({
    get: () => props.modelValue?.timeIn1 ?? "",
    set: (value) => updateField("timeIn1", value),
  }),
  timeOut1: computed({
    get: () => props.modelValue?.timeOut1 ?? "",
    set: (value) => updateField("timeOut1", value),
  }),
  timeIn2: computed({
    get: () => props.modelValue?.timeIn2 ?? "",
    set: (value) => updateField("timeIn2", value),
  }),
  timeOut2: computed({
    get: () => props.modelValue?.timeOut2 ?? "",
    set: (value) => updateField("timeOut2", value),
  }),
};

const timeFields = [
  { key: "timeIn1", suffix: "Time In 1" },
  { key: "timeOut1", suffix: "Time Out 1" },
  { key: "timeIn2", suffix: "Time In 2" },
  { key: "timeOut2", suffix: "Time Out 2" },
];
</script>

<template>
  <div class="row q-col-gutter-sm">
    <div class="col-12 text-h6">{{ dayLabel }}</div>
  </div>
  <div class="row q-col-gutter-sm">
    <q-input
      v-for="field in timeFields"
      :key="field.key"
      outlined
      class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
      :label="`${dayLabel} ${field.suffix}`"
      v-model="fieldModels[field.key].value"
      mask="time"
    >
      <template #append>
        <q-icon name="access_time" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-time v-model="fieldModels[field.key].value">
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-time>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>
</template>
