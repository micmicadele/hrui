<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { ref, reactive, onMounted, watch } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import { SessionStorage, useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useTimeLogsStore } from "src/stores/Employee/TimeLogs/logs-store";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { getDate } from "./hooks/date_manip";
import moment from "moment";

const isLoading = ref(false);
const $q = useQuasar();
const timeLogsStore = useTimeLogsStore();
const is_hr = SessionStorage.getItem("is_hr");
const EmpID = SessionStorage.getItem("auth-store");
const curr_year = new Date().getFullYear();
const current_date = getDate(curr_year, "current");

const InitialValues = {
  Employee: is_hr == 1 ? "" : +EmpID,
  Branches: "",
  UserID: EmpID,
  pay_freq: "Monthly",
  start_period: getDate(curr_year, "min"),
  end_period: getDate(curr_year, "max"),
  type: "emp",
};

const data = reactive(InitialValues);

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const showDialog = () => {
  const valid = validator();
  if (!valid) {
    return;
  }

  let type = data.type;

  if (type == "emp") {
    show.action = printDetails;
    show.title = "Generate DTR report for this Employee?";
  } else if (type == "division") {
    show.action = printDetails;
    show.title = `Generate DTR report for ${data.Branches}?`;
  }

  show.show = true;
};

const validator = () => {
  if (data.Employee == "" && is_hr == 1 && data.type == "emp") {
    $q.notify({
      type: "negative",
      message: `Employee is required!`,
    });
    return false;
  }

  if (data.Branches == "" && data.type == "division") {
    $q.notify({
      type: "negative",
      message: `Please indicate division!`,
    });
    return false;
  }

  if (data.pay_freq == "" && data.type == "division") {
    $q.notify({
      type: "negative",
      message: `Please indicate pay frequency!`,
    });
    return false;
  }

  if (data.start_period == "" || data.end_period == "") {
    $q.notify({
      type: "negative",
      message: `Please complete the form!`,
    });
    return false;
  }

  return true;
};

const printDetails = async () => {
  isLoading.value = true;

  const formData = {
    EmpID: data.Employee,
    division: data.Branches,
    pay_freq: data.pay_freq,
    UserID: data.UserID,
    type: data.type,
    start_period: moment(data.start_period).format("YYYY-MM-DD"),
    end_period: moment(data.end_period).format("YYYY-MM-DD"),
  };

  try {
    const response = await timeLogsStore.printDTR(formData);

    // forms
    window.open(
      response,
      `dtr_${formData.type}_${formData.EmpID}_${formData.start_period}_${formData.end_period}`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${
        error?.response.data.message || "Failed to print, please try again"
      }.`,
    });
  }
  isLoading.value = false;
};

watch(
  () => data.start_period,
  (newVal, oldVal) => {
    if (newVal != "") {
      data.end_period = getDate(curr_year, "max", newVal);
    }
  }
);

onMounted(async () => {});
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="q-gutter-sm" v-if="is_hr == 1">
        <q-radio v-model="data.type" val="emp" label="Per Employee" />
        <q-radio v-model="data.type" val="division" label="Per Division" />
      </div>
      <div class="row">
        <EmployeeSelectorAll
          v-if="data.type == 'emp' && is_hr == 1"
          :data="data"
          :css="'col-12'"
          :customLabel="'Employee'"
        />
        <div class="col-12 row" v-if="data.type == 'division'">
          <BranchSelector
            :isRange="false"
            :data="data"
            :css="'col-xs-12 col-md-6 q-pa-md'"
          />
          <q-select
            outlined
            class="col-xs-12 col-md-6 q-pa-md"
            :options="[
              { label: 'Monthly', value: 'Monthly' },
              { label: 'Semi-Monthly', value: 'Semi-Monthly' },
            ]"
            label="Pay Frequency"
            v-model="data.pay_freq"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>

        <q-input
          outlined
          label="From"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="data.start_period"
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
                  v-model="data.start_period"
                  :options="(date) => date <= current_date"
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <!-- to -->
        <q-input
          outlined
          label="To"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="data.end_period"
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
                  v-model="data.end_period"
                  :options="
                    (date) => {
                      const maxDate = moment(data.start_period)
                        .add(30, 'days')
                        .format('YYYY/MM/DD');
                      return (
                        date >= data.start_period &&
                        date <= maxDate &&
                        date <= current_date
                      );
                    }
                  "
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
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          color="primary"
          icon="print"
          label="Print"
          @click="showDialog()"
        />
      </div>
    </CardContainer>

    <FormDialog :dialog="show" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
