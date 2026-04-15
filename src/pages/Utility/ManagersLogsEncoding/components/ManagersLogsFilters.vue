<script setup>
const props = defineProps({
  loading: Boolean,
  managerOptions: {
    type: Array,
    default: () => [],
  },
  months: {
    type: Array,
    default: () => [],
  },
  yearOptions: {
    type: Array,
    default: () => [],
  },
  employeeId: {
    type: [String, Number],
    default: "",
  },
  month: {
    type: String,
    default: "",
  },
  year: {
    type: Number,
    default: new Date().getFullYear(),
  },
});

const emit = defineEmits([
  "extract",
  "filter-managers",
  "update:employeeId",
  "update:month",
  "update:year",
]);

const handleManagerFilter = (val, update, abort) => {
  emit("filter-managers", val, update, abort);
};
</script>

<template>
  <div class="row justify-center">
    <q-select
      :readonly="loading"
      use-input
      label="Select Employee"
      dense
      outlined
      class="col-xs-12 col-md-3 q-ma-md"
      :options="managerOptions"
      hide-selected
      fill-input
      :model-value="employeeId"
      @update:model-value="emit('update:employeeId', $event)"
      @filter="handleManagerFilter"
      option-label="Wname"
      option-value="EmpID"
      emit-value
      map-options
    >
      <template #no-option>
        <q-item>
          <q-item-section class="text-black"> No results </q-item-section>
        </q-item>
      </template>
    </q-select>

    <q-select
      dense
      outlined
      class="col-xs-12 col-md-2 q-ma-md"
      :options="months"
      label="Select Month"
      :model-value="month"
      @update:model-value="emit('update:month', $event)"
      option-label="label"
      option-value="value"
      emit-value
      map-options
    />

    <q-select
      dense
      outlined
      class="col-xs-12 col-md-2 q-ma-md"
      :options="yearOptions"
      label="Year"
      :model-value="year"
      @update:model-value="emit('update:year', $event)"
      option-label="label"
      option-value="value"
      emit-value
      map-options
    />

    <q-btn
      @click="emit('extract')"
      label="Extract"
      class="col-xs-12 col-md-3 q-ma-md"
      color="primary"
      icon="info"
      dense
    >
      <q-tooltip>Initialize Form</q-tooltip>
    </q-btn>
  </div>
</template>
