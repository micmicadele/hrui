<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useStaffSchedStore } from "src/stores/Tasks/StaffScheduling/staff-scheduling-store";
import { onMounted, reactive, ref, toRefs, watch } from "vue";
import { sched_col } from "./constants/columns";
import { SessionStorage, useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const $q = useQuasar();
const minDate = moment().format("YYYY/MM/01");
const row_val = ref(null);
const staffSchedStore = useStaffSchedStore();
const is_loading = ref(false);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const employee = reactive({
  val: [],
  opt: [],
});

const branches = reactive({
  val: [],
  opt: [],
});

const isFirstRun = ref(true);

const getBranches = async () => {
  is_loading.value = true;
  const response = await staffSchedStore.fetchBranch(empid, is_hr);

  const { data } = response;

  branches.val = branches.opt = data;
  is_loading.value = false;
  return;
};

const getDetails = async (Branch) => {
  is_loading.value = true;
  const formData = {
    Branches: Branch,
  };

  const response = await staffSchedStore.fetchBranchEmployees(formData);

  const { data } = response;

  employee.val = data;
  employee.opt = await employee.val;

  is_loading.value = false;
  return;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "ee":
        employee.val = employee.opt.filter(
          (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "branch":
        branches.val = branches.opt.filter(
          (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
    }
  });
};

const generateSchedule = async () => {
  is_loading.value = true;
  console.log(data.value.Branches);
  if (data.value?.Branches == "" || !data.value.Branches) {
    $q.notify({
      type: "negative",
      message: `Please indicate branch.`,
    });

    is_loading.value = false;
    return;
  }

  const formData = {
    Branches: data.value?.Branches,
    Employees: data.value?.Employees ? data.value.Employees : [],
  };

  try {
    const response = await staffSchedStore.generateSchedule(formData);

    data.value.staff = response?.data ? response.data.sched : [];
    data.value.Employees = response?.data ? response.data.Employees : [];
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data.message}`,
    });
  }
  is_loading.value = false;
  return;
};

const removeRow = async () => {
  if (row_val.value) {
    data.value.staff = data.value.staff.filter(
      (val) => val.row_key !== row_val.value.row_key
    );

    data.value.Employees = data.value.Employees.filter(
      (val) => val !== row_val.value.empid
    );

    if (data.value.Employees?.length > 0) {
      await generateSchedule();
    }

    row_val.value = null;
    return;
  }

  $q.notify({
    type: "negative",
    message: "Something went wrong, please try again.",
  });
  return;
};

const confirmAction = (data, type) => {
  row_val.value = data;

  switch (type) {
    case "remove":
      $q.dialog({
        title: "Confirm",
        message: "Remove this row?",
        cancel: true,
        persistent: true,
      })
        .onOk(() => {
          removeRow();
        })
        .onCancel(() => {
          //
        });

      break;
    case "save":
      dialog.value.show = true;
      dialog.value.title = "Save this schedule?";
      dialog.value.icon = "save";
      dialog.value.label = "Save";
      dialog.value.action = action;
      break;
    case "generate":
      $q.dialog({
        title: "Generate",
        message: "Generate schedule for this branch?",
        cancel: true,
        persistent: true,
      })
        .onOk(() => {
          generateSchedule();
        })
        .onCancel(() => {
          //
        });

      break;
  }
};

const correctTimeFormat = (row, field) => {
  const time = row[field];
  if (!time) return; // Skip if no input

  // Extract hours and minutes
  let [hours, minutes] = time.split(":").map(Number);

  // Ensure hours are within valid range
  if (hours < 0) hours = 0;
  if (hours > 24) hours = 24;

  // Reset minutes to 0 (removing minutes entirely)
  minutes = 0;

  // Update the field with corrected time format
  row[field] = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}`;
};

const validateTime = (value) => {
  if (!value) return true;

  const timePattern = /^([0-1]?[0-9]|2[0-4]):[0-5][0-9]$/;
  if (!timePattern.test(value)) {
    return "Invalid time format";
  }

  const [hours, mins] = value.split(":").map(Number);

  if (hours < 0 || hours > 24) {
    return "Time must be between 00:00 and 24:00";
  }

  if (mins > 0) {
    return "Minutes must be 00";
  }

  return true;
};

watch(
  () => data.value.Branches,
  async (newVal, oldVal) => {
    if (newVal != "" && newVal != oldVal) {
      if (!isFirstRun.value) {
        data.value.staff = [];
        data.value.Employees = [];
      } else {
        isFirstRun.value = false;
      }

      employee.opt = [];
      employee.val = [];
      await getDetails(newVal);
    }
  }
);

onMounted(async () => {
  await getBranches();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Schedule Details</p>

      <div class="row">
        <q-select
          outlined
          fill-input
          use-input
          hide-selected
          class="col-xs-12 col-md-4 q-pa-md"
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'branch');
            }
          "
          :options="branches.val"
          label="Select Branch"
          v-model="data.Branches"
          option-label="brloc"
          option-value="brloc"
          emit-value
          map-options
        >
          <template v-if="data.Branches" v-slot:append>
            <q-icon
              name="cancel"
              @click.stop.prevent="data.Branches = null"
              class="cursor-pointer"
            /> </template
        ></q-select>
        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          outlined
          label="Period From"
          v-model="data.period_from"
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
                  v-model="data.period_from"
                  :options="(date) => date >= minDate"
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
          class="col-xs-12 col-md-4 q-pa-md"
          outlined
          label="Period From"
          v-model="data.period_to"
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
                  v-model="data.period_to"
                  :options="(date) => date >= minDate"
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
        <q-select
          :loading="is_loading"
          :disable="employee.val.length == 0"
          outlined
          class="col-12 q-pa-md"
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'ee');
            }
          "
          :options="employee.val"
          label="Select Employees"
          v-model="data.Employees"
          option-label="wname"
          option-value="EmpID"
          use-input
          fill-input
          emit-value
          map-options
          multiple
          use-chips
          stack-label
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>
      </div>
      <div class="q-mt-md" align="right">
        <q-btn
          :label="'Generate Schedule'"
          :disable="data.Branches == ''"
          :icon="'downloading'"
          color="primary"
          @click="confirmAction(null, 'generate')"
          :loading="submitting"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            {{
              data.Branches == ""
                ? "Please indicate branch"
                : data.staff.length == 0
                ? "Generate Schedule"
                : "Re-generate Schedule"
            }}
          </q-tooltip></q-btn
        >
      </div>
    </CardContainer>
    <CardContainer>
      <div>
        <q-table
          :dense="$q.screen.lt.md"
          flat
          title="Schedule"
          :rows="data.staff"
          :columns="sched_col"
          row-key="row_key"
          :rows-per-page-options="[0]"
          :loading="submitting"
        >
          <template v-slot:body-cell-in1="props">
            <q-td>
              <q-input
                class="q-pa-md"
                dense
                outlined
                v-model="props.row.in1"
                mask="##:##"
                :rules="[validateTime]"
                @blur="() => correctTimeFormat(props.row, 'in1')"
              >
                <template v-slot:append>
                  <q-icon name="access_time" class="cursor-pointer">
                    <q-popup-proxy
                      cover
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-time v-model="props.row.in1">
                        <div class="row items-center justify-end">
                          <q-btn
                            v-close-popup
                            label="Close"
                            color="primary"
                            flat
                          />
                        </div>
                      </q-time>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-td>
          </template>
          <template v-slot:body-cell-out1="props">
            <q-td>
              <q-input
                dense
                class="q-pa-md"
                outlined
                v-model="props.row.out1"
                mask="##:##"
                :rules="[validateTime]"
                @blur="() => correctTimeFormat(props.row, 'out1')"
              >
                <template v-slot:append>
                  <q-icon name="access_time" class="cursor-pointer">
                    <q-popup-proxy
                      cover
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-time v-model="props.row.out1">
                        <div class="row items-center justify-end">
                          <q-btn
                            v-close-popup
                            label="Close"
                            color="primary"
                            flat
                          />
                        </div>
                      </q-time>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-td> </template
          ><template v-slot:body-cell-in2="props">
            <q-td>
              <q-input
                dense
                :disable="props.row.in2 == '-'"
                class="q-pa-md"
                outlined
                v-model="props.row.in2"
                mask="##:##"
                :rules="[validateTime]"
                @blur="() => correctTimeFormat(props.row, 'in2')"
              >
                <template v-slot:append>
                  <q-icon name="access_time" class="cursor-pointer">
                    <q-popup-proxy
                      cover
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-time v-model="props.row.in2">
                        <div class="row items-center justify-end">
                          <q-btn
                            v-close-popup
                            label="Close"
                            color="primary"
                            flat
                          />
                        </div>
                      </q-time>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-td>
          </template>
          <template v-slot:body-cell-out2="props">
            <q-td>
              <q-input
                dense
                class="q-pa-md"
                :disable="props.row.in2 == '-'"
                outlined
                v-model="props.row.out2"
                mask="##:##"
                :rules="[validateTime]"
                @blur="() => correctTimeFormat(props.row, 'out2')"
              >
                <template v-slot:append>
                  <q-icon name="access_time" class="cursor-pointer">
                    <q-popup-proxy
                      cover
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-time v-model="props.row.out2">
                        <div class="row items-center justify-end">
                          <q-btn
                            v-close-popup
                            label="Close"
                            color="primary"
                            flat
                          />
                        </div>
                      </q-time>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-td>
          </template>
          <template v-slot:body-cell-restday="props">
            <q-td>
              <q-select
                multiple
                dense
                outlined
                v-model="props.row.rest_days"
                :options="[
                  { label: 'Monday', value: '1' },
                  { label: 'Tuesday', value: '2' },
                  { label: 'Wednesday', value: '3' },
                  { label: 'Thursday', value: '4' },
                  { label: 'Friday', value: '5' },
                  { label: 'Saturday', value: '6' },
                  { label: 'Sunday', value: '7' },
                ]"
                :label="`Select ${props.row.no_of_rd_days} rest day${
                  props.row.no_of_rd_days == 1 ? '' : 's'
                }`"
                option-value="value"
                emit-value
                map-options
                :max-values="props.row.no_of_rd_days"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  {{
                    `Select ${props.row.no_of_rd_days} rest day${
                      props.row.no_of_rd_days == 1 ? "" : "s"
                    }`
                  }}
                </q-tooltip></q-select
              >
            </q-td>
          </template>
          <template v-slot:body-cell-action="props">
            <q-td>
              <q-btn
                color="red"
                dense
                round
                flat
                icon="remove"
                align="center"
                @click="confirmAction(props.row, 'remove')"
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
      <div class="q-mt-md" align="right">
        <q-btn
          :disable="data.staff.length == 0"
          :label="'Save'"
          :icon="'save'"
          color="primary"
          @click="confirmAction(null, 'save')"
          :loading="submitting"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            {{
              data.staff.length == 0
                ? "No generated schedule, can`t save"
                : "Save Schedule"
            }}
          </q-tooltip></q-btn
        >
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="is_loading" />
  </q-form>
</template>
