<script setup>
import { shortenDate } from "src/hooks/dateTimeFormatter";

const props = defineProps({
  employeeInfo: {
    type: Object,
    default: null,
  },
  imageSrc: {
    type: String,
    default: "",
  },
});

const displayValue = (value) =>
  value === null || value === undefined || value === "" ? "-" : value;

const displayDate = (value) => (value ? shortenDate(value) : "-");
</script>

<template>
  <div class="row">
    <div class="col-xs-12 col-md-6">
      <div class="row justify-center">
        <q-img
          class="q-pa-xs"
          :src="imageSrc"
          spinner-color="white"
          style="border-radius: 150px; width: 200px; height: 200px"
        />
      </div>
    </div>

    <div class="col-xs-12 col-md-6 q-mt-md">
      <div class="row items-center q-gutter-sm text-body1">
        <div
          class="text-weight-bold q-px-sm q-py-xs"
          style="border-radius: 10%; background-color: black; color: white"
        >
          {{ displayValue(employeeInfo?.EmpID) }}
        </div>
        <div>{{ displayValue(employeeInfo?.Wname) }}</div>
      </div>

      <div class="q-mt-md text-body1">
        {{ displayValue(employeeInfo?.Positn) }}
      </div>

      <div class="q-mt-md text-body1">
        {{ displayDate(employeeInfo?.dHired) }}
      </div>

      <div class="q-mt-md text-body1 text-weight-bold">
        {{ displayValue(employeeInfo?.YearsInService) }}
      </div>
    </div>
  </div>
</template>
