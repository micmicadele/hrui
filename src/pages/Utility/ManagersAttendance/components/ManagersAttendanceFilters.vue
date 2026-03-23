<script setup>
/* eslint-disable vue/no-mutating-props */
const emit = defineEmits(["extract", "filter-employees"]);

const handleFilter = (val, update, abort) => {
  emit("filter-employees", val, update, abort);
};

defineProps({
  data: {
    type: Object,
    required: true,
  },
  employeeOptions: {
    type: Array,
    default: () => [],
  },
  employeeReadonly: {
    type: Boolean,
    default: false,
  },
  months: {
    type: Array,
    default: () => [],
  },
});
</script>

<template>
  <div class="row col-xs-12">
    <q-select
      v-model="data.selectedMonth"
      dense
      outlined
      class="col-xs-12 col-lg q-ma-sm"
      :options="months"
      label="Select Month"
      map-options
      option-label="label"
      option-value="value"
    />
    <q-select
      v-model="data.selectedYear"
      dense
      outlined
      class="col-xs-12 col-lg q-ma-sm"
      :options="[
        {
          label: +data.selectedYear - 1,
          value: +data.selectedYear - 1,
        },
        {
          label: +data.selectedYear,
          value: +data.selectedYear,
        },
        {
          label: +data.selectedYear + 1,
          value: +data.selectedYear + 1,
        },
      ]"
      label="Year"
      option-label="label"
      option-value="value"
      emit-value
      map-options
    />

    <q-select
      v-model="data.selectedEmployee"
      :readonly="employeeReadonly"
      use-input
      label="Select Employee"
      dense
      outlined
      class="col-xs-12 col-lg q-ma-sm"
      :options="employeeOptions"
      hide-selected
      fill-input
      option-label="label"
      option-value="value"
      emit-value
      map-options
      @filter="handleFilter"
    >
      <template v-slot:no-option>
        <q-item>
          <q-item-section class="text-black"> No results </q-item-section>
        </q-item>
      </template>
    </q-select>

    <q-btn
      class="col-xs-12 col-lg-2 q-ma-sm"
      color="primary"
      label="Extract"
      @click="emit('extract')"
    />
  </div>
</template>
