<script setup>
import { computed } from "vue";
import {
  daExtractionOptions,
  daPayFrequencyOptions,
} from "../constants/extraction-options";

const props = defineProps({
  dateFrom: String,
  dateTo: String,
  dataToExtract: [String, Object],
  payFreq: String,
  loading: Boolean,
});

const emit = defineEmits([
  "update:dateFrom",
  "update:dateTo",
  "update:dataToExtract",
  "update:payFreq",
  "extract",
]);

const dateFromModel = computed({
  get: () => props.dateFrom,
  set: (value) => emit("update:dateFrom", value),
});

const dateToModel = computed({
  get: () => props.dateTo,
  set: (value) => emit("update:dateTo", value),
});

const dataToExtractModel = computed({
  get: () => props.dataToExtract,
  set: (value) => emit("update:dataToExtract", value),
});

const payFreqModel = computed({
  get: () => props.payFreq,
  set: (value) => emit("update:payFreq", value),
});
</script>

<template>
  <q-card-section>
    <div class="row">
      <q-input
        outlined
        v-model="dateFromModel"
        label="From Date"
        readonly
        class="q-pa-md col-xs-12 col-md-3"
      >
        <template #append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date v-model="dateFromModel" mask="YYYY-MM-DD">
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>

      <q-input
        outlined
        v-model="dateToModel"
        label="To Date"
        readonly
        class="q-pa-md col-xs-12 col-md-3"
      >
        <template #append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date v-model="dateToModel" mask="YYYY-MM-DD">
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>

      <q-select
        outlined
        class="q-pa-md col-xs-12 col-md-3"
        :options="daExtractionOptions"
        label="Data to Extract"
        v-model="dataToExtractModel"
        option-label="label"
        option-value="value"
        emit-value
        map-options
        fill-input
        new-value-mode="add"
      />

      <q-select
        outlined
        class="q-pa-md col-xs-12 col-md-3"
        :options="daPayFrequencyOptions"
        label="Pay Frequency"
        v-model="payFreqModel"
        option-label="label"
        option-value="value"
        emit-value
        map-options
        fill-input
        clearable
        new-value-mode="add"
      />
    </div>
    <div align="right" class="q-mr-md">
      <q-btn
        label="Extract"
        color="primary"
        :loading="loading"
        @click="emit('extract')"
      />
    </div>
  </q-card-section>
</template>
