<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { useStaffSchedStore } from "src/stores/Tasks/StaffScheduling/staff-scheduling-store";
import { onMounted, reactive, ref, toRefs, watch } from "vue";
import { sched_col } from "./constants/columns";
import { makeid } from "src/hooks/utilities";
import { useQuasar } from "quasar";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const $q = useQuasar();
const staffSchedStore = useStaffSchedStore();
const loading = ref(false);
const row_val = ref(null);
const employee = reactive({
  val: [],
  opt: [],
});

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    employee.val = employee.opt.filter(
      (v) => (v.wname.toLocaleLowerCase().indexOf(needle) > -1)
    );
  });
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
        mondayID: 0,
        tuesdayID: 0,
        wednesdayID: 0,
        thursdayID: 0,
        fridayID: 0,
        saturdayID: 0,
        sundayID: 0,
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
    }
  }

};

const removeRow = () => {
  if (row_val.value) {
    data.value.staff = data.value.staff.filter((val) => val.row_key !== row_val.value);
  }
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


watch(
  () => data.value.Branches,
  async (newVal, oldVal) => {

    if (newVal != "") {
      await getDetails(newVal);
    }
  }
);

onMounted(async () => {

});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Schedule Details</p>
      <div class="row">
        <BranchSelector :data="data" :css="'col-xs-12 col-md-6'" :custom_label="'Branch'" />

        <q-select :loading=loading :disable="employee.val.length == 0" outlined hide-selected fill-input use-input
          class="col-xs-12 col-md-6 q-pa-md" @filter="filterFn" :options="employee.val" label="Select Employee"
          v-model="data.Employee" option-label="wname" option-value="EmpID" emit-value map-options>
          <template v-slot:append>
            <q-icon color="primary" name="add" class="cursor-pointer" @click="confirmAction(null, 'add')" />
          </template></q-select>
      </div>
    </CardContainer>
    <CardContainer>
      <q-table :dense="$q.screen.lt.md" :rows="data.staff" :columns="sched_col" row-key="row_key" :loading="submitting">

        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn dense round flat icon="remove" align="center" @click="confirmAction(props.row.row_key, 'remove')">
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Remove
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
      <div class="q-mt-md" align="right">
        <q-btn :label="dialog.label" :icon="dialog.icon" color="primary" @click="confirmAction(null, 'save')"
          :loading="submitting" />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
