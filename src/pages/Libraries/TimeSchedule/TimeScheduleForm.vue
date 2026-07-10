<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import DailyTimeScheduleFields from "src/components/forms/DailyTimeScheduleFields.vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const scheduleDays = [
  {
    dayLabel: "Monday",
    fields: {
      timeIn1: "timein1",
      timeOut1: "timeout1",
      timeIn2: "timein2",
      timeOut2: "timeout2",
    },
  },
  {
    dayLabel: "Tuesday",
    fields: {
      timeIn1: "timeintue1",
      timeOut1: "timeouttue1",
      timeIn2: "timeintue2",
      timeOut2: "timeouttue2",
    },
  },
  {
    dayLabel: "Wednesday",
    fields: {
      timeIn1: "timeinwed1",
      timeOut1: "timeoutwed1",
      timeIn2: "timeinwed2",
      timeOut2: "timeoutwed2",
    },
  },
  {
    dayLabel: "Thursday",
    fields: {
      timeIn1: "timeinthu1",
      timeOut1: "timeoutthu1",
      timeIn2: "timeinthu2",
      timeOut2: "timeoutthu2",
    },
  },
  {
    dayLabel: "Friday",
    fields: {
      timeIn1: "timeinfri1",
      timeOut1: "timeoutfri1",
      timeIn2: "timeinfri2",
      timeOut2: "timeoutfri2",
    },
  },
  {
    dayLabel: "Saturday",
    fields: {
      timeIn1: "timeinsat1",
      timeOut1: "timeoutsat1",
      timeIn2: "timeinsat2",
      timeOut2: "timeoutsat2",
    },
  },
  {
    dayLabel: "Sunday",
    fields: {
      timeIn1: "timeinsun1",
      timeOut1: "timeoutsun1",
      timeIn2: "timeinsun2",
      timeOut2: "timeoutsun2",
    },
  },
];

const getScheduleValue = (fields) => ({
  timeIn1: data.value[fields.timeIn1],
  timeOut1: data.value[fields.timeOut1],
  timeIn2: data.value[fields.timeIn2],
  timeOut2: data.value[fields.timeOut2],
});

const updateScheduleValue = (fields, value) => {
  data.value[fields.timeIn1] = value.timeIn1;
  data.value[fields.timeOut1] = value.timeOut1;
  data.value[fields.timeIn2] = value.timeIn2;
  data.value[fields.timeOut2] = value.timeOut2;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Time Schedule Information</p>
      <div class="row">
        <q-checkbox
          left-label
          v-model="data.NextDayLogOut"
          label="Next Day Log Out"
          checked-icon="task_alt"
          unchecked-icon="highlight_off"
        />

        <q-checkbox
          left-label
          v-model="data.isFlexi"
          label="Flexi Time"
          checked-icon="task_alt"
          unchecked-icon="highlight_off"
        />
      </div>

      <div class="row q-col-gutter-sm">
        <q-input
          outlined
          label="Description will be automatically generated."
          class="col-xs-12 col-md-6"
          type="text"
          placeholder="Description will be automatically generated."
          disable
          v-model="data.descript"
        />
        <q-input
          outlined
          label="Remarks *"
          class="col-xs-12 col-md-6"
          type="text"
          v-model="data.remarks"
        />
      </div>
      <DailyTimeScheduleFields
        v-for="scheduleDay in scheduleDays"
        :key="scheduleDay.dayLabel"
        :day-label="scheduleDay.dayLabel"
        :model-value="getScheduleValue(scheduleDay.fields)"
        @update:model-value="updateScheduleValue(scheduleDay.fields, $event)"
      />
      <!-- BUTTON -->
      <div class="q-pa-md" align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
