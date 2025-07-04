<script setup>
import moment from "moment";
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);

const dateLimiter = (date, type) => {
  if (type == "start") {
    return (
      date <=
      (data.value[data.value.type].EndDate == ""
        ? moment().format("YYYY/MM/DD")
        : data.value[data.value.type].EndDate)
    );
  }

  if (type == "end") {
    return (
      date >=
      (data.value[data.value.type].StartDate == ""
        ? moment().format("YYYY/MM/DD")
        : data.value[data.value.type].StartDate)
    );
  }
};
</script>

<template>
  <p class="text-subtitle2">Leave Application</p>
  <div class="row">
    <q-select
      outlined
      hide-selected
      fill-input
      use-input
      class="col-xs-12 col-md-3 q-pa-md"
      :options="[
        { type: 'Vacation Leave', val: 'VL' },
        { type: 'Sick Leave', val: 'SL' },
        { type: 'Emergency Leave', val: 'EL' },
        { type: 'Bereavement Leave', val: 'BL' },
        { type: 'Paternity Leave', val: 'PL' },
        { type: 'Maternity Leave', val: 'ML' },
      ]"
      label="Select Leave Type"
      v-model="data[data.type].LeaveType"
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
      class="col-xs-12 col-md-3 q-pa-md"
      v-model="data[data.type].StartDate"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date
              v-model="data[data.type].StartDate"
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
      class="col-xs-12 col-md-3 q-pa-md"
      v-model="data[data.type].EndDate"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date
              v-model="data[data.type].EndDate"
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
    <q-input
      outlined
      label="No of Days"
      class="col-xs-12 col-md-3 q-pa-md"
      v-model="data[data.type].NoOfDays"
    >
    </q-input>
  </div>
  <div class="row">
    <q-input
      outlined
      label="Reason"
      class="col-12 q-pa-md"
      v-model="data[data.type].Reason"
    />
  </div>
</template>
