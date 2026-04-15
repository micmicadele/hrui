<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { ref, reactive, watch } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useTimeLogsStore } from "src/stores/Employee/TimeLogs/logs-store";
import { getDate } from "./hooks/date_manip";
import { usePrintBlob } from "src/composables/usePrintBlob";
import TimeLogsReportFilters from "./components/TimeLogsReportFilters.vue";
import moment from "moment";

const isLoading = ref(false);
const $q = useQuasar();
const timeLogsStore = useTimeLogsStore();
const is_hr = SessionStorage.getItem("is_hr");
const EmpID = SessionStorage.getItem("auth-store");
const curr_year = new Date().getFullYear();
const current_date = getDate(curr_year, "current");
const { openBlobUrl } = usePrintBlob();

const InitialValues = {
  Employee: is_hr == 1 ? "" : +EmpID,
  Branches: "",
  UserID: EmpID,
  pay_freq: "Monthly",
  start_period: moment().format("YYYY/MM/01"),
  end_period: moment().endOf("month").format("YYYY/MM/DD"),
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

    openBlobUrl(
      response,
      `dtr_${formData.type}_${formData.EmpID}_${formData.start_period}_${formData.end_period}`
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
  (newVal) => {
    if (newVal != "") {
      data.end_period = getDate(curr_year, "max", newVal);
    }
  }
);
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <TimeLogsReportFilters
        :data="data"
        :is-hr="is_hr"
        :current-date="current_date"
        @submit="showDialog"
      />
    </CardContainer>

    <FormDialog :dialog="show" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
