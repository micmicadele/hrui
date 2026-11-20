<script setup>
import moment from "moment";
import { SessionStorage, useQuasar } from "quasar";
import { useDisciplinaryActionStore } from "src/stores/Employee/DisciplinaryAction/disciplinary-action-store";
import { reactive, toRefs, watch } from "vue";
import { useFinalizedDTRStore } from "src/stores/Reports/FinalDTRPerEmp/final-dtr-emp-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import FilingRequestsDialog from "./FilingRequestsDialog.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import DAExtractionFilters from "./DAExtractionFilters.vue";
import DAExtractionResultsTable from "./DAExtractionResultsTable.vue";
const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const { extractDA, printExtractedDA, extractFilings } =
  useDisciplinaryActionStore();
const { print } = useFinalizedDTRStore();
const $q = useQuasar();
const emp_id = SessionStorage.getItem("auth-store");
const { openBlobUrl } = usePrintBlob();

const utils = reactive({
  loading: false,
  filter: "",
});

const now = moment();
const data = reactive({
  rows: [],
});

const filingsDialog = reactive({
  show: false,
  icon: "visibility",
  title: "HR Filing Requests",
  rowData: null,
  filings: [],
});

const formData = reactive({
  dateFrom: now.clone().startOf("month").format("YYYY-MM-DD"),
  dateTo: now.clone().endOf("month").format("YYYY-MM-DD"),
  userID: emp_id,
  pay_freq: "",
  type: "",
  category: "",
  type_meaning: "",
  query_mode: "",
  data_to_extract: "",
});

const validate = () => {
  if (formData.data_to_extract == "") {
    return false;
  }

  return true;
};

const printFinalizedDTR = async (row_details) => {
  utils.loading = true;

  const formData = {
    particulars: row_details.EmpID,
    type: row_details.type,
    year: row_details.year,
    month: row_details.month,
  };

  try {
    const response = await print(formData);

    openBlobUrl(
      response,
      `dtr_${formData.type}_${formData.particulars}_${formData.month}_${formData.year}`
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error?.response.data.message || "Failed to print, please try again"
      }.`,
    });
  }

  utils.loading = false;
  return;
};

const confirmAction = () => {
  const is_valid = validate();

  if (!is_valid) {
    $q.notify({
      type: "negative",
      message: `Please complete the form!`,
    });
    return;
  }

  extract();
};

const extract = async () => {
  utils.loading = true;

  const dataToSubmit = {
    ...formData,
    type: formData.data_to_extract?.type,
    category: formData.data_to_extract?.category,
    type_meaning: formData.data_to_extract?.type_meaning,
    query_mode: formData.data_to_extract?.query_mode,
  };

  try {
    const response = await extractDA(dataToSubmit);

    const { data: responseData } = response;

    if (responseData?.length <= 0) {
      data.rows = [];

      $q.notify({
        type: "negative",
        message: `"No data found."`,
      });
    } else {
      const result = responseData.map((details, index) => ({
        ...details,
      }));

      data.rows = result;
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "No data found."}`,
    });
  }
  utils.loading = false;
  return;
};

const extractFiledApplications = async (row_details) => {
  utils.loading = true;
  console.log(row_details);
  const dataToSubmit = {
    start_date: formData.dateFrom,
    end_date: formData.dateTo,
    empid: row_details.EmpID,
  };

  filingsDialog.rowData = row_details;

  try {
    const response = await extractFilings(dataToSubmit);

    const { data: responseData } = response;

    if (responseData?.length <= 0) {
      filingsDialog.filings = [];
    } else {
      const result = responseData.map((details, index) => ({
        ...details,
      }));

      filingsDialog.filings = result;
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "No data found."}`,
    });
  }

  filingsDialog.show = true;
  utils.loading = false;
  return;
};

const generateExcelOnExtractedData = async () => {
  utils.loading = true;
  if (formData.data_to_extract?.type_meaning == "ABS") {
    const reportData = data.rows.flatMap((dt) =>
      dt.particulars.map((part) => ({
        EmployeeID: dt.EmpID,
        Name: dt.Wname,
        Division: dt.Division,
        type: part.type,
        date: part.ViolDate,
        noOfDays: part.total,
      }))
    );
  } else {
    const reportData = data.rows.map((dt) => ({
      EmployeeID: dt.EmpID,
      Name: dt.Wname,
      Division: dt.Division,
      Particulars: dt.particulars,
    }));
  }

  exportDataToCSV(
    reportData,
    `CSV_extracted_data_disciplinary_action_${formData.type}_${formData.category}_${formData.dateFrom}_${formData.dateTo}_${formData.data_to_extract?.category}_${formData.data_to_extract?.type}`
  );

  utils.loading = false;
  return;
};

const printExtractedData = async () => {
  utils.loading = true;

  const dataToSubmit = {
    ...formData,
    type: formData.data_to_extract?.type,
    category: formData.data_to_extract?.category,
    type_meaning: formData.data_to_extract?.type_meaning,
    query_mode: formData.data_to_extract?.query_mode,
  };

  try {
    const response = await printExtractedDA(dataToSubmit);

    openBlobUrl(
      response,
      `PDF_extracted_data_disciplinary_action_${formData.type}_${formData.category}_${formData.dateFrom}_${formData.dateTo}_${formData.data_to_extract?.category}_${formData.data_to_extract?.type}`
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "No data found."}`,
    });
  }
  utils.loading = false;
  return;
};

watch(
  () => [formData.dateFrom, formData.dateTo],
  ([newFrom, newTo], [oldFrom, oldTo]) => {
    if (!newFrom || !newTo) return;

    const from = moment(newFrom, moment.ISO_8601, true);
    const to = moment(newTo, moment.ISO_8601, true);

    if (!from.isValid() || !to.isValid()) return;

    if (newFrom !== oldFrom) {
      if (!from.isSame(moment(oldFrom), "month")) {
        formData.dateTo = from.clone().endOf("month").format("YYYY-MM-DD");
        return;
      }

      if (from.isAfter(to)) {
        formData.dateTo = from.format("YYYY-MM-DD");
        return;
      }
    }

    if (newTo !== oldTo) {
      if (!to.isSame(moment(oldTo), "month")) {
        formData.dateFrom = to.clone().startOf("month").format("YYYY-MM-DD");
        return;
      }

      if (to.isBefore(from)) {
        formData.dateFrom = to.format("YYYY-MM-DD");
        return;
      }
    }

    formData.dateFrom = from.format("YYYY-MM-DD");
    formData.dateTo = to.format("YYYY-MM-DD");
  }
);

watch(
  () => [
    formData.dateFrom,
    formData.dateTo,
    formData.data_to_extract,
    formData.pay_freq,
  ],
  ([newValStart, newValEnd]) => {
    data.rows = [];
  },
  { immediate: true }
);

const closeDialog = () => {
  formData.data_to_extract = "";
  formData.pay_freq = "";
  data.rows = [];

  //
  dialog.value.show = !dialog.value.show;
  return;
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent full-width>
    <q-card>
      <q-card-section class="q-gutter-md">
        <q-btn
          rounded
          icon="close"
          color="red"
          :disable="utils.loading"
          v-close-popup
          @click="closeDialog"
        />

        <q-avatar icon="archive" color="primary" text-color="white" />
        <span class="q-ml-sm">{{ dialog.title }}</span>
      </q-card-section>

      <DAExtractionFilters
        v-model:date-from="formData.dateFrom"
        v-model:date-to="formData.dateTo"
        v-model:data-to-extract="formData.data_to_extract"
        v-model:pay-freq="formData.pay_freq"
        :loading="utils.loading"
        @extract="confirmAction"
      />

      <DAExtractionResultsTable
        :type="formData.data_to_extract?.type_meaning"
        :rows="data.rows"
        :filter="utils.filter"
        @update:filter="utils.filter = $event"
        @download-excel="generateExcelOnExtractedData"
        @download-pdf="printExtractedData"
        @print-dtr="printFinalizedDTR"
        @view-filings="extractFiledApplications"
      />
    </q-card>

    <FilingRequestsDialog :dialog="filingsDialog" />
    <LoadingComponent :isSubmitting="utils.loading" />
  </q-dialog>
</template>
