<script setup>
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);

const dateLimiter = (date, type) => {
  if (type == "start") {
    return (
      date <=
      (data.value.end_date == ""
        ? moment().format("YYYY/MM/DD")
        : data.value.end_date)
    );
  }

  if (type == "end") {
    return (
      date >=
      (data.value.start_date == ""
        ? moment().format("YYYY/MM/DD")
        : data.value.start_date)
    );
  }
};
</script>

<template>
  <div class="row">
    <q-select
      outlined
      hide-selected
      fill-input
      use-input
      class="col-xs-12 col-md-6 q-pa-md"
      :options="[
        { type: 'Vacation Leave', val: 'VL' },
        { type: 'Sick Leave', val: 'SL' },
        { type: 'Emergency Leave', val: 'EL' },
        { type: 'Bereavement Leave', val: 'BL' },
        { type: 'Paternity Leave', val: 'PL' },
        { type: 'Maternity Leave', val: 'ML' },
      ]"
      label="Select Leave Type"
      v-model="data.type"
      option-label="type"
      option-value="val"
      emit-value
      map-options
    />
  </div>
  <div class="row">
    <q-input
      outlined
      label="Start Date"
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="data.start_date"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date
              v-model="data.start_date"
              :options="(date) => dateLimiter(date, 'start')"
            >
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
      label="End Date"
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="data.end_date"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date
              v-model="data.end_date"
              :options="(date) => dateLimiter(date, 'end')"
            >
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>
  <div class="row">
    <q-input
      outlined
      label="No of Days"
      class="col-xs-12 col-md-6 q-py-md q-px-md"
      v-model="data.NoOfDays"
    >
    </q-input>
    <q-input
      outlined
      label="Reason"
      class="col-xs-12 col-md-6 q-py-md q-px-md"
      v-model="data.reason"
    >
    </q-input>
  </div>
</template>
