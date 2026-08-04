<script setup>
import moment from "moment";
import { useQuasar } from "quasar";
import CardContainer from "src/components/CardContainer.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { useProRateStore } from "src/stores/Employee/ProRate/pro-rate-store";
import { toRefs, watch } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  submitting: Boolean,
});

const { data, action, submitting } = toRefs(props);
const { fetchData } = useProRateStore();
const $q = useQuasar();
//effectivity date should be atleast today same with cutoffdate

const dateOptions = {
  maxDate: moment().format("YYYY/MM/DD"),
};

console.log(dateOptions.maxDate);

const fetchEmployeeDetails = async (empId) => {
  if (data.value.uid == null || data.value.uid == undefined) {
    try {
      const response = await fetchData({ EmpID: empId }, "fetch");

      const { data: empData } = response;

      Object.keys(data.value).forEach((key) => {
        data.value[key] = empData[key];
      });

      data.value.EmpID = +empId;
      data.value.Employee = +empId;
    } catch (error) {
      console.log(error);
    }
  }
};

watch(
  () => data.value.Employee,
  (newVal) => {
    if (newVal != null && newVal != undefined && newVal != "") {
      fetchEmployeeDetails(newVal);
    }
  }
);

const confirmAction = () => {
  $q.dialog({
    dark: false,
    title: "Confirm",
    message: "Would you like to save the ff data?",
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      action.value();
    })
    .onCancel(() => {
      //no action
    })
    .onDismiss(() => {
      //no action
    });
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Salary Information</p>
      <div class="row">
        <EmployeeSelector
          :readonly="data.uid != null && data.uid != undefined"
          :data="data"
          :css="'col-xs-12 col-md-3'"
          :customLabel="'Employee'"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          type="text"
          label="Division"
          v-model="data.Division"
          readonly
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          type="text"
          label="Paying Company"
          v-model="data.PayCo"
          readonly
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          type="text"
          label="Pay Frequency"
          v-model="data.PayFreq"
          readonly
        />
      </div>
    </CardContainer>
    <CardContainer>
      <div class="row">
        <q-input
          outlined
          prefix="₱"
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          type="number"
          label="Old Basic Salary"
          v-model="data.OldSalary"
          readonly
        />
        <q-input
          outlined
          prefix="₱"
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          type="number"
          label="New Basic Salary"
          v-model="data.NewSalary"
        />

        <q-input
          outlined
          readonly
          label="Effectivity Date"
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          v-model="data.EffectiveDate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.EffectiveDate" mask="YYYY-MM-DD">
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
          readonly
          label="Cutoff Date"
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          v-model="data.CutoffDate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.CutoffDate" mask="YYYY-MM-DD">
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
        <q-input
          outlined
          prefix="₱"
          class="col-12 q-py-md q-px-md"
          type="textarea"
          label="Remarks (To be recorded in employee records)"
          v-model="data.Remarks"
        />
      </div>

      <div align="right">
        <q-btn
          label="Submit"
          icon="save"
          color="primary"
          @click="confirmAction"
          :loading="submitting"
        />
      </div>
    </CardContainer>
  </q-form>
</template>
