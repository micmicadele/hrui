<script setup>
import moment from "moment";
import { onMounted, toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);

const dateLimiter = (date, type) => {
  if (type == "start") {
    return (
      date <=
      (data.value[data.value.type].EndTime == ""
        ? moment().format("YYYY/MM/DD")
        : data.value[data.value.type].EndTime)
    );
  }

  if (type == "end") {
    return (
      date >=
      (data.value[data.value.type].StartTime == ""
        ? moment().format("YYYY/MM/DD")
        : data.value[data.value.type].StartTime)
    );
  }
};

onMounted(() => {
  data.value[data.value.type].Projcode = `${data.value.EmpId}_${moment().format(
    "MMDDYYYYhhmmss"
  )} `;
});
</script>

<template>
  <p class="text-subtitle2">Work From Home Application</p>
  <div class="row">
    <q-input
      outlined
      label="Start Date"
      class="col-xs-12 col-md-4 q-pa-md"
      v-model="data[data.type].StartTime"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date
              v-model="data[data.type].StartTime"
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
      class="col-xs-12 col-md-4 q-pa-md"
      v-model="data[data.type].EndTime"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date
              v-model="data[data.type].EndTime"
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
      label="Project Code"
      class="col-xs-12 col-md-4 q-pa-md"
      readonly
      v-model="data[data.type].Projcode"
    >
    </q-input>
  </div>
  <div class="row">
    <q-input
      outlined
      type="textarea"
      label="Reason"
      class="col-12 q-pa-md"
      v-model="data[data.type].Reason"
    />
    <q-input
      outlined
      label="Project Name (Optional)"
      class="col-12 q-pa-md"
      v-model="data[data.type].Projname"
    />
  </div>
</template>
