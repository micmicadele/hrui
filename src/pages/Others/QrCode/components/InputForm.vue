<script setup>
import { toRefs } from "vue";

const props = defineProps({
  model: Object,
  id: String,
  action: {
    type: Function,
    default: () => { },
  },

  design: {
    type: String,
    default: "col-xs-12 col-md-12",
  },

  icon: {
    type: String,
    default: "keyboard",
  },

  label: {
    type: String,
    default: "",
  },

  required: {
    type: Boolean,
    default: false,
  },

  type: {
    type: String,
    default: 'default',
  },
});

const { model, id, label, design, required } = toRefs(props);

const mapRules = {
  phone: [
    (val) => !required.value || (val && val.length >= 0) || `${label.value} is required.`,
    (val) => val.length === 0 || /^[0-9]{10,15}$/.test(val) || `${label.value} must be 11 digits.`,
    (val) => val.length === 0 || val.charAt(0) === '0' || `${label.value} must start with 0.`,
  ],
  integer: [
    (val) => !required.value || (val && val.length >= 0) || `${label.value} is required.`,
    (val) => val.length === 0 || Number.isInteger(Number(val)) || `${label.value} must be a valid integer.`,
  ],
  email: [
    (val) => !required.value || (val && val.length >= 0) || `${label.value} is required.`,
    (val) => val.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Invalid email format.',
  ],
  default: [
    (val) => !required.value || (val && val.length >= 0) || `${label.value} is required.`,
  ]
}

</script>
<template>
  <q-input outlined :class="design" :label="label" @blur="action(model[id], id)" v-model="model[id]" lazy-rules
    :rules="mapRules[type]">
    <template v-slot:prepend>
      <q-icon :name="icon" />
    </template>
  </q-input>
</template>
