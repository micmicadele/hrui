<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { useStaffSchedStore } from "src/stores/Tasks/StaffScheduling/staff-scheduling-store";
import { onMounted, reactive, ref, toRefs, watch } from "vue";
import { sched_col } from "./constants/columns";
import { makeid } from "src/hooks/utilities";
import { useQuasar } from "quasar";
import { useTimeScheduleStore } from "src/stores/Libraries/TimeSchedule/time-schedule-store";
import moment from "moment";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const $q = useQuasar();
const staffSchedStore = useStaffSchedStore();
const timeIDStore = useTimeScheduleStore();
const loading = ref(false);
const row_val = ref(null);
const employee = reactive({
  val: [],
  opt: [],
});

const time_sched = reactive({
  val: [],
  opt: [],
});

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case 'ee':
        employee.val = employee.opt.filter(
          (v) => (v.wname.toLocaleLowerCase().indexOf(needle) > -1)
        );
        break;
      case 'id':
        time_sched.val = time_sched.opt.filter(
          (v) => (v.descript.toLocaleLowerCase().indexOf(needle) > -1)
        );
        break;

    }
  });
};

const getTimeID = async () => {
  loading.value = true;

  try {
    const response = await timeIDStore.getAllTimeSchedule();

    time_sched.val = response;
    time_sched.opt = await time_sched.val;
  } catch (err) {
    //
  }
  loading.value = false;
  return;

};

const getDetails = async (Branch) => {
  loading.value = true;
  const formData = {
    Branches: Branch
  };

  const response = await staffSchedStore.fetchBranchEmployees(formData);

  const { data } = response;

  employee.val = data;
  employee.opt = await employee.val;

  loading.value = false;
  return;
};

const addEmployee = () => {

  if (data.value.Employee) {

    const details = employee.val.find((val) => +val.EmpID === +data.value.Employee);

    if (details) {
      const ee_details = {
        row_key: makeid(4),
        EmpID: details?.EmpID,
        wname: details?.wname,
        mondayID: null,
        tuesdayID: null,
        wednesdayID: null,
        thursdayID: null,
        fridayID: null,
        saturdayID: null,
        sundayID: null,
      };

      //validate if existing in table
      const is_invalid = data.value.staff.filter((val) => +val.EmpID === data.value.Employee);

      if (is_invalid?.length > 0) {
        //notify
        $q.notify({
          type: 'negative',
          message: 'Employee is already in the table.'
        });
        return;
      }

      data.value.staff.push(ee_details);

      let new_emp_list = employee.opt.filter((val) => +val.EmpID !== +data.value.Employee);
      employee.val = new_emp_list;
      employee.opt = new_emp_list;

      data.value.Employee = '';
      return;
    }

    $q.notify({
      type: 'negative',
      message: 'Something went wrong, please try again.'
    });
    return;
  }

};

const removeRow = () => {
  if (row_val.value) {
    data.value.staff = data.value.staff.filter((val) => val.row_key !== row_val.value.row_key);

    let ee_details = { EmpID: row_val.value.EmpID, wname: row_val.value.wname };
    employee.val.push(ee_details);
    employee.opt.push(ee_details);

    row_val.value = null;
    return;
  }

  $q.notify({
    type: 'negative',
    message: 'Something went wrong, please try again.'
  });
  return;
};

const confirmAction = (data, type) => {

  row_val.value = data;
  dialog.value.show = true;

  switch (type) {
    case 'remove':
      dialog.value.title = 'Remove this row?';
      dialog.value.icon = 'info';
      dialog.value.label = 'Confirm';
      dialog.value.action = removeRow;
      break;
    case 'save':
      dialog.value.title = 'Save this schedule?';
      dialog.value.icon = 'save';
      dialog.value.label = 'Save';
      dialog.value.action = action;
      break;
    case 'add':
      dialog.value.title = 'Add this employee?';
      dialog.value.icon = 'save';
      dialog.value.label = 'Save';
      dialog.value.action = addEmployee;
      break;
  }

};

const dateLimiter = (date, type) => {
  if (type == "start") {
    return (
      date <=
      (data.value.period_to == ""
        ? moment().format("YYYY/MM/DD")
        : data.value.period_to)
    );
  }

  if (type == "end") {
    return (
      date >=
      (data.value.period_from == ""
        ? moment().format("YYYY/MM/DD")
        : data.value.period_from)
    );
  }
};

watch(
  () => data.value.Branches,
  async (newVal, oldVal) => {

    if (newVal != "") {
      data.value.staff = [];
      data.value.Employee = '';
      employee.opt = [];
      employee.val = [];
      await getDetails(newVal);
    }
  }
);

onMounted(async () => {

  await getTimeID();

});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Schedule Details</p>

      <div class="row">
        <BranchSelector :data="data" :css="'col-xs-12 col-md-6'" :custom_label="'Branch'" />

        <q-select :loading=loading :disable="employee.val.length == 0" outlined use-input
          class="col-xs-12 col-md-6 q-pa-md" @filter="(val, update, abort) => { filterFn(val, update, abort, 'ee') }"
          :options="employee.val" label="Select Employee" v-model="data.Employee" option-label="wname"
          option-value="EmpID" emit-value map-options>
          <template v-slot:append>
            <q-icon color="primary" name="add" class="cursor-pointer" @click.stop="confirmAction(null, 'add')" />
          </template>
        </q-select>
      </div>
      <div class="row">
        <q-input class="col-xs-12 col-md-6 q-pa-md" outlined label="Period From" v-model="data.period_from" mask="date">
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                <q-date v-model="data.period_from" :options="(date) => dateLimiter(date, 'start')">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input class="col-xs-12 col-md-6 q-pa-md" outlined label="Period From" v-model="data.period_to" mask="date">
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                <q-date v-model="data.period_to" :options="(date) => dateLimiter(date, 'end')">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
    </CardContainer>
    <CardContainer>
      <div>
        <q-table :dense="$q.screen.lt.md" flat :rows="data.staff" :columns="sched_col" row-key="row_key"
          :rows-per-page-options="[0]" :loading="submitting">
          <!-- mon -->
          <template v-slot:body-cell-mon="props">
            <q-td>
              <q-select dense borderless hide-selected fill-input use-input class="col-xs-12 col-md-6 q-pa-md"
                @filter="(val, update, abort) => { filterFn(val, update, abort, 'id') }" :options="time_sched.val"
                label="Monday ID" v-model="props.row.mondayID" option-label="descript" option-value="timeid" emit-value
                map-options />

            </q-td>
          </template>

          <!-- tue -->
          <template v-slot:body-cell-tue="props">
            <q-td>
              <q-select dense borderless hide-selected fill-input use-input class="col-xs-12 col-md-6 q-pa-md"
                @filter="(val, update, abort) => { filterFn(val, update, abort, 'id') }" :options="time_sched.val"
                label="Tuesday ID" v-model="props.row.tuesdayID" option-label="descript" option-value="timeid"
                emit-value map-options />

            </q-td>
          </template>
          <!-- wed -->
          <template v-slot:body-cell-wed="props">
            <q-td>
              <q-select dense borderless hide-selected fill-input use-input class="col-xs-12 col-md-6 q-pa-md"
                @filter="(val, update, abort) => { filterFn(val, update, abort, 'id') }" :options="time_sched.val"
                label="Wednesday ID" v-model="props.row.wednesdayID" option-label="descript" option-value="timeid"
                emit-value map-options />

            </q-td>
          </template>
          <!-- thur -->
          <template v-slot:body-cell-thur="props">
            <q-td>
              <q-select dense borderless hide-selected fill-input use-input class="col-xs-12 col-md-6 q-pa-md"
                @filter="(val, update, abort) => { filterFn(val, update, abort, 'id') }" :options="time_sched.val"
                label="Thursday ID" v-model="props.row.thursdayID" option-label="descript" option-value="timeid"
                emit-value map-options />

            </q-td>
          </template>
          <!-- fri -->
          <template v-slot:body-cell-fri="props">
            <q-td>
              <q-select dense borderless hide-selected fill-input use-input class="col-xs-12 col-md-6 q-pa-md"
                @filter="(val, update, abort) => { filterFn(val, update, abort, 'id') }" :options="time_sched.val"
                label="Friday ID" v-model="props.row.fridayID" option-label="descript" option-value="timeid" emit-value
                map-options />

            </q-td>
          </template>
          <!-- sat -->
          <template v-slot:body-cell-sat="props">
            <q-td>
              <q-select dense borderless hide-selected fill-input use-input class="col-xs-12 col-md-6 q-pa-md"
                @filter="(val, update, abort) => { filterFn(val, update, abort, 'id') }" :options="time_sched.val"
                label="Saturday ID" v-model="props.row.saturdayID" option-label="descript" option-value="timeid"
                emit-value map-options />
            </q-td>
          </template>
          <!-- sun -->
          <template v-slot:body-cell-sun="props">
            <q-td>
              <q-select dense borderless hide-selected fill-input use-input class="col-xs-12 col-md-6 q-pa-md"
                @filter="(val, update, abort) => { filterFn(val, update, abort, 'id') }" :options="time_sched.val"
                label="Sunday ID" v-model="props.row.sundayID" option-label="descript" option-value="timeid" emit-value
                map-options />
            </q-td>
          </template>

          <template v-slot:body-cell-action="props">
            <q-td>
              <q-btn color="red" dense round flat icon="remove" align="center"
                @click="confirmAction(props.row, 'remove')">
                <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                  Remove
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </div>
      <div class="q-mt-md" align="right">
        <q-btn :label="dialog.label" :icon="dialog.icon" color="primary" @click="confirmAction(null, 'save')"
          :loading="submitting" />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
