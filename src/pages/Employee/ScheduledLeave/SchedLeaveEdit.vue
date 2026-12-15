<script setup>
import { ref, toRefs, watch } from "vue";
import { scheduling_columns } from "./constants/columns";
import { useScheduledLeaveStore } from "src/stores/Employee/ScheduledLeave/sched-leave-store";
import { data } from "autoprefixer";
import { eventsFn, getEventColor } from "./constants/hooks";
import moment from "moment";
import { useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";

const props = defineProps({
  dialog: Object,
  rows: Object,
});

const { dialog, rows } = toRefs(props);
const $q = useQuasar();
const loading = ref(false);
const schedLeaveStore = useScheduledLeaveStore();

const getDetails = async () => {
  const data = await schedLeaveStore.getAllScheduledLeaves(
    dialog.value.data.empID,
    dialog.value.data.nyear
  );

  return data;
};

const reScheduleLeave = async () => {
  loading.value = true;

  const formData = { ...dialog.value.data };

  formData.schedule.forEach((sched) => {
    if (
      sched.leaveFrom == "" ||
      sched.leaveFrom == null ||
      sched.leaveTo == "" ||
      sched.leaveTo == null
    ) {
      loading.value = false;
      $q.notify({
        type: "negative",
        message: `Please fill in all required fields.`,
      });

      return;
    }

    let from = moment(sched.leaveFrom).format("YYYY/MM/DD");
    let to = moment(sched.leaveTo).format("YYYY/MM/DD");

    if (moment(to).isBefore(moment(from))) {
      loading.value = false;
      $q.notify({
        type: "negative",
        message: `Invalid date range, please double check.`,
      });
      return;
    }

    if (sched.totalLeave <= 0) {
      loading.value = false;
      $q.notify({
        type: "negative",
        message: `Invalid leave dates, all days selected are not working days.`,
      });
      return;
    }
  });
  try {
    const response = await schedLeaveStore.reScheduleLeave(
      formData,
      formData.id
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
    rows.value.data = await getDetails();
    dialog.value.show = false;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const computeSchedule = async () => {
  const formData = {
    ...dialog.value.data,
  };

  try {
    const response = await schedLeaveStore.computeScheduledLeave(formData);

    let updatedSchedule = [...dialog.value.data.schedule];

    response.data.forEach((computed) => {
      updatedSchedule = updatedSchedule.map((original) => {
        if (original.no === computed.no) {
          return {
            ...original,
            ...computed, // merge updated properties
          };
        }
        return original;
      });
    });

    // After completing the updates, assign the updated schedule back to data.value
    dialog.value.data.schedule = updatedSchedule;
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
};

watch(
  () =>
    dialog.value.data.schedule.map((s) => ({
      leaveFrom: s.leaveFrom,
      leaveTo: s.leaveTo,
    })),
  async (newVal, oldVal) => {
    let compute = true;

    if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
      newVal.forEach((sched) => {
        if (!sched.leaveFrom || !sched.leaveTo) {
          compute = false;
          return;
        }

        let from = moment(sched.leaveFrom).format("YYYY/MM/DD");
        let to = moment(sched.leaveTo).format("YYYY/MM/DD");

        if (moment(to).isBefore(moment(from))) {
          compute = false;
          return;
        }
      });

      if (compute) {
        await computeSchedule();
      }
    }
  }
);
</script>
<template>
  <q-dialog v-model="dialog.show">
    <q-card style="width: 1100px; max-width: 80vw">
      <div class="flex justify-between items-center q-pa-md">
        <p class="text-h6">Re-Scheduling of Leave</p>
        <q-chip
          size="lg"
          text-color="black"
          color="white"
          icon="airline_seat_flat"
        >
          {{ dialog.data.rest_days ? dialog.data.rest_days : "N/A" }}
        </q-chip>
      </div>
      <div class="flex justify-center items-center q-pa-md">
        <table v-if="$q.screen.gt.sm"><tbody>
          <tr>
            <td>
              <p
                class="q-ma-sm q-pa-sm bg-blue"
                style="
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="hotel" size="20px"></q-icon> REST DAY
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm bg-yellow"
                style="
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="redeem" size="20px"></q-icon> HOLIDAY
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm bg-orange"
                style="
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="night_shelter" size="20px"></q-icon> REST DAY +
                HOLIDAY
              </p>
            </td>
          </tr>
        </tbody></table>
      </div>
      <div class="row">
        <q-table
          class="row col-12"
          flat
          :rows="dialog.data.schedule"
          :columns="scheduling_columns"
          row-key="no"
          :rows-per-page-options="[0]"
          no-data-label="No Schedules."
        >
          <template v-slot:body-cell-leaveFrom="props">
            <q-td>
              <q-input
                class="col-xs-12 col-md-6"
                outlined
                dense
                :label-color="props.row.is_invalid == true ? 'red' : 'black'"
                label="Start Date"
                v-model="props.row.leaveFrom"
                mask="date"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      cover
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date
                        v-model="props.row.leaveFrom"
                        :events="
                          (date) =>
                            eventsFn(dialog.data.dates_with_events, date)
                        "
                        :event-color="
                          (date) =>
                            getEventColor(dialog.data.dates_with_events, date)
                        "
                        :options="
                          (date) =>
                            date >= dialog.data.minDate &&
                            date <= dialog.data.maxDate
                        "
                      >
                        <div class="row items-center justify-end">
                          <q-btn
                            v-close-popup
                            label="Close"
                            color="primary"
                            flat
                          />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-td>
          </template>

          <template v-slot:body-cell-leaveTo="props">
            <q-td>
              <q-input
                class="col-xs-12 col-md-6"
                outlined
                dense
                :label-color="props.row.is_invalid == true ? 'red' : 'black'"
                label="End Date"
                v-model="props.row.leaveTo"
                mask="date"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      cover
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date
                        v-model="props.row.leaveTo"
                        :events="
                          (date) =>
                            eventsFn(dialog.data.dates_with_events, date)
                        "
                        :event-color="
                          (date) =>
                            getEventColor(dialog.data.dates_with_events, date)
                        "
                        :options="
                          (date) =>
                            date >= dialog.data.minDate &&
                            date <= dialog.data.maxDate
                        "
                      >
                        <div class="row items-center justify-end">
                          <q-btn
                            v-close-popup
                            label="Close"
                            color="primary"
                            flat
                          />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-td>
          </template>

          <template v-slot:body-cell-totalLeave="props">
            <q-td align="center">
              <q-chip square>
                <q-avatar color="green" text-color="white">{{
                  props.row.totalLeave
                }}</q-avatar>
                Days
              </q-chip>
            </q-td>
          </template>

          <template v-slot:body-cell-action="props">
            <q-td>
              <q-badge
                v-if="props.row"
                rounded
                color="grey"
                label="No Actions"
              />
            </q-td>
          </template>
        </q-table>
      </div>
      <q-card-actions align="right" class="bg-white text-indigo-14">
        <q-btn
          class="q-pa-md q-ma-md"
          color="primary"
          :label="dialog.label"
          @click="reScheduleLeave"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <LoadingComponent :isSubmitting="loading" />
</template>
