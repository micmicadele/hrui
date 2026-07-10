<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useManagersDTRStore } from "src/stores/Reports/ManagersDTR/managers-dtr-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import EmployeeSelectorManager from "src/components/Selectors/EmployeeSelectorManager.vue";
import DatePeriodDialog from "src/components/CustomDialogs/DatePeriodDialog.vue";
import PayPeriodDialog from "src/components/CustomDialogs/PayPeriodDialog.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import { useDateRangeDialog } from "src/composables/useDateRangeDialog";
import { usePrintBlob } from "src/composables/usePrintBlob";
import FinalizedDtrCutoffTable from "src/components/reports/FinalizedDtrCutoffTable.vue";

const InitialValues = {
  Employee: "",
};

const fetching = ref(false);
const filter = ref("");
const hr_emp_id = SessionStorage.getItem("hr_emp_id");
const $q = useQuasar();
const finalizedDtrStore = useManagersDTRStore();
const rows = ref([]);
const row_data = ref(null);
const data = reactive(InitialValues);
const { openBlobUrl } = usePrintBlob();
const {
  dateDialog: date_dialog,
  hasDateRange,
  openDateRangeDialog,
  resetDateRangeDialog,
} = useDateRangeDialog();

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const pay_dialog = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
  data: { start_period: "", end_period: "" },
  state: false,
});

const extract = async () => {
  fetching.value = true;
  rows.value = await finalizedDtrStore.getCutoff(data.Employee);
  if (rows.value.length == 0) {
    $q.notify({
      type: "negative",
      message: `No Records Found!`,
    });
  }
  fetching.value = false;
};

const generateExcel = async () => {
  fetching.value = true;

  pay_dialog.state = true;

  const formData = {
    UserID: hr_emp_id,
    EmpID: data.Employee,
    start_period: pay_dialog.data.start_period,
    end_period: pay_dialog.data.end_period,
  };

  try {
    const response = await finalizedDtrStore.fetchExcelData(formData);

    if (response) {
      exportDataToCSV(
        response,
        `Summary_Report_Manager's_Attendance_${pay_dialog.data.start_period}_${pay_dialog.data.end_period}`
      );
    }

    $q.notify({
      type: "positive",
      message: `Downloading Excel File now...`,
    });

    pay_dialog.show = false;
    pay_dialog.data.start_period = null;
    pay_dialog.data.end_period = null;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  pay_dialog.state = false;
  fetching.value = false;
};

const showDialog = (action, type, row) => {
  if (type == "excel") {
    pay_dialog.show = true;
    pay_dialog.action = generateExcel;
    pay_dialog.title = "Generate Excel for this pay period?";
    return;
  }

  const valid = validator();
  if (!valid) {
    return;
  }

  if (type == "extract") {
    show.show = true;
    show.action = action;
    show.title = "Extract Cutoffs for this Employee?";
  } else if (type == "print") {
    show.show = true;
    show.action = action;
    row_data.value = row;
    show.title = "Print this cutoff?";
  } else if (type == "all") {
    show.show = true;
    show.action = action;
    show.title = "Print all finalized DTR for this Employee?";
  } else if (type == "range") {
    openDateRangeDialog({
      action,
      title: "Extract DTR for this Employee?",
    });
  }
};

const validator = () => {
  if (data.Employee == "") {
    $q.notify({
      type: "negative",
      message: `Employee is required!`,
    });
    return false;
  }
  return true;
};

const printDetails = async () => {
  fetching.value = true;

  const formData = {
    empid: data.Employee,
    month: row_data.value.month,
    year: row_data.value.year,
  };

  try {
    const response = await finalizedDtrStore.print(formData);

    openBlobUrl(
      response,
      `finalized_managers_dtr_for_${formData.empid}_${formData.month}_${formData.year}`
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}.`,
    });
  }
  fetching.value = false;
};

const printAll = async () => {
  fetching.value = true;

  const formData = {
    empid: data.Employee,
  };

  try {
    const response = await finalizedDtrStore.printAll(formData);

    openBlobUrl(response, `finalized_managers_dtr_for_${formData.empid}`);
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}.`,
    });
  }
  fetching.value = false;
};

const printRange = async () => {
  fetching.value = true;
  date_dialog.state = true;

  if (!hasDateRange()) {
    $q.notify({
      type: "negative",
      message: `Please indicate date period.`,
    });
    fetching.value = false;
    return;
  }

  const formData = {
    empid: data.Employee,
    start_period: date_dialog.data.start_date,
    end_period: date_dialog.data.end_date,
  };

  try {
    const response = await finalizedDtrStore.printRange(formData);

    openBlobUrl(
      response,
      `finalized_managers_dtr_for_${formData.empid}_${formData.start_period}_${formData.end_period}`
    );

    resetDateRangeDialog();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}.`,
    });
  }
  date_dialog.state = false;
  fetching.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <EmployeeSelectorManager
        :data="data"
        :css="'col-12'"
        :customLabel="'Employee'"
      />
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          class="q-mr-sm"
          color="orange"
          icon="summarize"
          label="Summary Report"
          @click="showDialog(extract, 'excel', null)"
        />
        <q-btn
          class="q-mr-sm"
          color="primary"
          icon="room_preferences"
          label="Extract"
          @click="showDialog(extract, 'all', null)"
        />
      </div>
    </CardContainer>

    <CardContainer v-if="rows.length > 0">
      <FinalizedDtrCutoffTable
        :rows="rows"
        :columns="columns"
        :filter="filter"
        :loading="fetching"
        :search-appearance="'outlined'"
        @update:filter="filter = $event"
        @print-all="showDialog(printAll, 'all', null)"
        @print-range="showDialog(printRange, 'range', null)"
        @print-row="showDialog(printDetails, 'print', $event)"
      />
    </CardContainer>
    <DatePeriodDialog :dialog="date_dialog" />
    <PayPeriodDialog :dialog="pay_dialog" />
    <FormDialog :dialog="show" />
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
</template>
