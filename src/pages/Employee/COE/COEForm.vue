<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/FormDialog.vue";
import { onMounted, ref, toRefs } from "vue";
import { typeChoices } from "./constants/options";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const employees = ref([]);
const utilityStore = useUtilityStore();

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

onMounted(async () => {
  employees.value = await getDetails();
  setEmployeeName(data.value.empId);
});

console.log(data.value.date);

const setEmployeeName = (empid) => {
  const selectedEmployee = employees.value.filter(
    (employee) => employee.EmpID == empid
  )[0];

  data.value.empId = selectedEmployee.wname; // Display the label based on empId
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="employees"
          label="Employee Name"
          v-model="data.empId"
          option-label="wname"
          option-value="EmpID"
          emit-value
          map-options
          :readonly="data.is_hr"
        />

        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="typeChoices"
          label="Type"
          v-model="data.type"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="Purpose"
          v-model="data.reason"
        />
      </div>
      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="indigo-14"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
