<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useQuasar } from "quasar";
import { useManagersDTRStore } from "src/stores/Reports/ManagersDTR/managers-dtr-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import EmployeeSelectorManager from "src/components/Selectors/EmployeeSelectorManager.vue";
import DatePeriodDialog from "src/components/CustomDialogs/DatePeriodDialog.vue";
import PayPeriodDialog from "src/components/CustomDialogs/PayPeriodDialog.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";

const InitialValues = {
  Employee: "",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const finalizedDtrStore = useManagersDTRStore();
const rows = ref([]);
const row_data = ref(null);
const data = reactive(InitialValues);

const monthMeaning = {
  2: "January",
  3: "February",
  4: "March",
  5: "April",
  6: "May",
  7: "June",
  8: "July",
  9: "August",
  10: "September",
  11: "October",
  12: "November",
  1: "December",
};

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const date_dialog = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
  data: { start_date: "", end_date: "" },
  state: false,
});

const pay_dialog = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
  data: { month: "", year: new Date().getFullYear() },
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

  if (pay_dialog.data.month == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate month!`,
    });

    fetching.value = false;
    return;
  }

  pay_dialog.state = true;

  const formData = {
    month: pay_dialog.data.month,
    year: pay_dialog.data.year,
  };

  try {
    const response = await finalizedDtrStore.fetchExcelData(formData);

    const { data } = response;

    if (data) {
      exportDataToCSV(
        data,
        `Summary_Report_Manager's_Attendance_${monthMeaning[+formData.month]}_${
          formData.year
        }`
      );
    }

    $q.notify({
      type: "positive",
      message: `Downloading Excel File now...`,
    });

    pay_dialog.show = false;
    pay_dialog.data.month = "";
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
    date_dialog.show = true;
    date_dialog.action = action;
    date_dialog.title = "Extract DTR for this Employee?";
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

    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      `finalized_managers_dtr_for_${formData.empid}_${formData.month}_${formData.year}`,
      "status=1,toolbar=1,menubar=1"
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

    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      `finalized_managers_dtr_for_${formData.empid}`,
      "status=1,toolbar=1,menubar=1"
    );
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

  if (date_dialog.data.start_date == "" || date_dialog.data.end_date == "") {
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

    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      `finalized_managers_dtr_for_${formData.empid}_${formData.start_period}_${formData.end_period}`,
      "status=1,toolbar=1,menubar=1"
    );

    date_dialog.show = false;
    date_dialog.data.start_date = "";
    date_dialog.data.end_date = "";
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
      <q-table
        flat
        bordered
        dense
        :rows="rows"
        :columns="columns"
        row-key="id"
        :filter="filter"
        :loading="fetching"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <h5>Payroll Cutoffs</h5>
          <q-space />
          <q-btn-dropdown
            class="q-mr-md"
            split
            color="primary"
            push
            glossy
            no-caps
            icon="print"
            label="Print"
          >
            <q-list>
              <q-item
                clickable
                v-close-popup
                @click="showDialog(printAll, 'all', null)"
              >
                <q-item-section>
                  <q-item-label>All Finalized DTR</q-item-label>
                </q-item-section>

                <q-tooltip class="bg-primary"
                  >Print all finalized DTR</q-tooltip
                >
              </q-item>

              <q-item
                clickable
                v-close-popup
                @click="showDialog(printRange, 'range', null)"
              >
                <q-item-section>
                  <q-item-label>Finalized DTR by date</q-item-label>
                </q-item-section>

                <q-tooltip class="bg-primary"
                  >Print finalized DTR by date</q-tooltip
                >
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <q-input
            borderless
            dense
            debounce="300"
            class="col-xs-12 col-md-2 q-mr-md"
            v-model="filter"
            placeholder="Search"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="print"
              align="center"
              @click="showDialog(printDetails, 'print', props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "PRINT DTR" }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template></q-table
      ></CardContainer
    >
    <DatePeriodDialog :dialog="date_dialog" />
    <PayPeriodDialog :dialog="pay_dialog" />
    <FormDialog :dialog="show" />
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
</template>
