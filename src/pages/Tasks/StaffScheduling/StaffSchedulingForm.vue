<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import StaffSchedulingFilters from "./components/StaffSchedulingFilters.vue";
import StaffSchedulingScheduleTable from "./components/StaffSchedulingScheduleTable.vue";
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

const getDetails = async (Branch, PayFreq) => {
  is_loading.value = true;
  const formData = {
    Branches: Branch,
    PayFreq: PayFreq,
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
  () => [data.value.Branches, data.value.PayFreq],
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
      await getDetails(data.value.Branches, data.value.PayFreq);
    }
  }
);

onMounted(async () => {
  await getBranches();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <StaffSchedulingFilters
      :branches="branches"
      :branch="data.Branches"
      :employee-ids="data.Employees"
      :employee-options="employee.val"
      :is-loading="is_loading"
      :min-date="minDate"
      :payfreq="data.PayFreq"
      :period-from="data.period_from"
      :period-to="data.period_to"
      :staff-count="data.staff.length"
      :submitting="submitting"
      @update:branch="data.Branches = $event"
      @update:employee-ids="data.Employees = $event"
      @update:period-from="data.period_from = $event"
      @update:period-to="data.period_to = $event"
      @update:payfreq="data.PayFreq = $event"
      @filter="
        ({ val, update, abort, type }) => filterFn(val, update, abort, type)
      "
      @generate="confirmAction(null, 'generate')"
    />

    <StaffSchedulingScheduleTable
      :columns="sched_col"
      :dense="$q.screen.lt.md"
      :rows="data.staff"
      :submitting="submitting"
      :validate-time="validateTime"
      @format-time="
        ({ row, field }) => {
          correctTimeFormat(row, field);
        }
      "
      @remove="confirmAction($event, 'remove')"
    />

    <CardContainer>
      <div class="q-mt-md" align="right">
        <q-btn
          color="primary"
          icon="save"
          :disable="data.staff.length == 0"
          :label="'Save'"
          :loading="submitting"
          @click="confirmAction(null, 'save')"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            {{
              data.staff.length == 0
                ? "No generated schedule, can`t save"
                : "Save Schedule"
            }}
          </q-tooltip>
        </q-btn>
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="is_loading" />
  </q-form>
</template>
