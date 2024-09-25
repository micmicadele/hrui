<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { makeid } from "src/hooks/utilities";
import { scheduling_columns } from "./constants/columns";
import { useQuasar } from "quasar";
import { useScheduledLeaveStore } from "src/stores/Employee/ScheduledLeave/sched-leave-store";
import { toRefs, ref, watch } from "vue";
import moment from "moment";
import { eventsFn, getEventColor } from "./constants/hooks";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const schedLeaveStore = useScheduledLeaveStore();
const $q = useQuasar();
const row_no = ref("");
const maxDate = ref(data.value.maxDate);
const minDate = ref(data.value.minDate);

const addRow = () => {
  let allFieldsFilled = true;

  data.value.schedule.forEach((sched) => {
    if (
      sched.leaveFrom == "" ||
      sched.leaveFrom == null ||
      sched.leaveTo == "" ||
      sched.leaveTo == null
    ) {
      sched.is_invalid = true;
      $q.notify({
        type: "negative",
        message: `Please fill in all required fields.`,
      });
      allFieldsFilled = false;
      return;
    }

    let from = moment(sched.leaveFrom).format("YYYY/MM/DD");
    let to = moment(sched.leaveTo).format("YYYY/MM/DD");

    if (moment(to).isBefore(moment(from))) {
      sched.is_invalid = true;
      $q.notify({
        type: "negative",
        message: `Invalid date range, please double check.`,
      });
      allFieldsFilled = false;
      return;
    }

    sched.is_invalid = false;
  });

  if (allFieldsFilled) {
    data.value.schedule.push({
      id: null,
      no: makeid(4),
      leaveFrom: "",
      leaveTo: "",
      totalLeave: 0,
      empID: data.value.empID,
      nyear: data.value.nyear,
      is_invalid: false,
    });
  }
};

const removeRow = async () => {
  data.value.schedule = await data.value.schedule.filter((obj) => {
    return obj.no !== row_no.value;
  });
};

const showDialog = (row_id, type) => {
  row_no.value = row_id;
  switch (type) {
    case "remove":
      dialog.value.action = removeRow;
      dialog.value.icon = "delete";
      dialog.value.title = "Remove this Schedule?";
      dialog.value.label = "Remove";
      break;
    case "add":
      dialog.value.action = addRow;
      dialog.value.icon = "save";
      dialog.value.title = "Add New Schedule?";
      dialog.value.label = "Add";
      break;
    case "save":
      dialog.value.action = action;
      dialog.value.icon = "save";
      dialog.value.title = "Save New Schedule?";
      dialog.value.label = "Save";
      break;
  }

  dialog.value.show = true;
};

const computeSchedule = async () => {
  const formData = {
    ...data.value,
  };

  try {
    const response = await schedLeaveStore.computeScheduledLeave(formData);

    let updatedSchedule = [...data.value.schedule];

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
    data.value.schedule = updatedSchedule;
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
    data.value.schedule.map((s) => ({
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
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="flex justify-between items-center">
        <p class="text-subtitle2">Scheduled Leave Information</p>
        <q-chip
          size="lg"
          text-color="black"
          color="white"
          icon="airline_seat_flat"
        >
          {{ data.rest_days ? data.rest_days : "N/A" }}
        </q-chip>
      </div>

      <div class="row">
        <q-table
          class="row col-12"
          flat
          :rows="data.schedule"
          :columns="scheduling_columns"
          row-key="no"
          :rows-per-page-options="[0]"
          no-data-label="No Schedules."
        >
          <template v-slot:top>
            <div class="col-12 flex justify-between items-center">
              <q-btn
                flat
                icon="add"
                label="New Schedule"
                color="primary"
                @click="showDialog(null, 'add')"
              />
              <table v-if="$q.screen.gt.sm">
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
                      <q-icon name="night_shelter" size="20px"></q-icon> REST
                      DAY + HOLIDAY
                    </p>
                  </td>
                </tr>
              </table>
            </div>
          </template>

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
                          (date) => eventsFn(data.dates_with_events, date)
                        "
                        :event-color="
                          (date) => getEventColor(data.dates_with_events, date)
                        "
                        :options="(date) => date >= minDate && date <= maxDate"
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
                          (date) => eventsFn(data.dates_with_events, date)
                        "
                        :event-color="
                          (date) => getEventColor(data.dates_with_events, date)
                        "
                        :options="(date) => date >= minDate && date <= maxDate"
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
              <q-btn
                dense
                round
                flat
                icon="delete"
                align="center"
                @click="showDialog(props.row.no, 'remove')"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  Remove
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </div>

      <div align="right">
        <q-btn
          label="Save"
          icon="save"
          color="primary"
          @click="showDialog(null, 'save')"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
