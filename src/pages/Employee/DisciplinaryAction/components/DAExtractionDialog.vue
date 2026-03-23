<script setup>
import moment from "moment";
import { SessionStorage, useQuasar } from "quasar";
import { useDisciplinaryActionStore } from "src/stores/Employee/DisciplinaryAction/disciplinary-action-store";
import { reactive, toRefs, watch } from "vue";
import { daExtraction_columns } from "../constants/columns";
import { useFinalizedDTRStore } from "src/stores/Reports/FinalDTRPerEmp/final-dtr-emp-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import FilingRequestsDialog from "./FilingRequestsDialog.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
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
      `dtr_${formData.type}_${formData.particulars}_${formData.month}_${formData.year}`,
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

  const reportData = data.rows.map((dt) => ({
    EmployeeID: dt.EmpID,
    Name: dt.Wname,
    Division: dt.Division,
    Particulars: dt.particulars,
  }));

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
      `PDF_extracted_data_disciplinary_action_${formData.type}_${formData.category}_${formData.dateFrom}_${formData.dateTo}_${formData.data_to_extract?.category}_${formData.data_to_extract?.type}`,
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

      <q-card-section>
        <div class="row">
          <q-input
            outlined
            v-model="formData.dateFrom"
            label="From Date"
            readonly
            class="q-pa-md col-xs-12 col-md-3"
          >
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="formData.dateFrom" mask="YYYY-MM-DD">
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
            v-model="formData.dateTo"
            label="To Date"
            readonly
            class="q-pa-md col-xs-12 col-md-3"
          >
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="formData.dateTo" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <q-select
            outlined
            class="q-pa-md col-xs-12 col-md-3"
            :options="[
              {
                label: 'VACATION LEAVE',
                value: {
                  type: 'LV',
                  type_meaning: 'VL',
                  query_mode: 1,
                  category: 'LATE',
                },
              },
              {
                label: 'SICK LEAVE',
                value: {
                  type: 'LV',
                  type_meaning: 'SL',
                  query_mode: 1,
                  category: 'LATE',
                },
              },
              {
                label: 'EMERGENCY LEAVE',
                value: {
                  type: 'LV',
                  type_meaning: 'EL',
                  query_mode: 1,
                  category: 'LATE',
                },
              },
              {
                label: 'OVERTIME',
                value: {
                  type: 'OT',
                  type_meaning: 'OT',
                  query_mode: 1,
                  category: 'LATE',
                },
              },
              {
                label: 'WORK FROM HOME',
                value: {
                  type: 'WFH',
                  type_meaning: 'WFH',
                  query_mode: 1,
                  category: 'LATE',
                },
              },
              {
                label: 'OFFICIAL BUSINESS',
                value: {
                  type: 'OBT',
                  type_meaning: 'OBT',
                  query_mode: 1,
                  category: 'LATE',
                },
              },
              {
                label: 'TARDINESS',
                value: {
                  type: 'LT',
                  type_meaning: 'LT',
                  query_mode: 1,
                  category: 'TARDINESS',
                },
              },
              {
                label: 'NON-FILING LEAVE',
                value: {
                  type: 'LV',
                  type_meaning: 'LV',
                  query_mode: 1,
                  category: 'NON',
                },
              },
              {
                label: 'NON-FILING UT',
                value: {
                  type: 'UT',
                  type_meaning: 'UT',
                  query_mode: 1,
                  category: 'NON',
                },
              },
              {
                label: 'HABITUAL ABSENCES',
                value: {
                  type: 'ABS',
                  type_meaning: 'ABS',
                  query_mode: 1,
                  category: '',
                },
              },
            ]"
            label="Data to Extract"
            v-model="formData.data_to_extract"
            option-label="label"
            option-value="value"
            emit-value
            map-options
            fill-input
            new-value-mode="add"
          />
          <q-select
            outlined
            class="q-pa-md col-xs-12 col-md-3"
            :options="[
              { label: 'Semi-Monthly', value: 'Semi-Monthly' },
              { label: 'Monthly', value: 'Monthly' },
            ]"
            label="Pay Frequency"
            v-model="formData.pay_freq"
            option-label="label"
            option-value="value"
            emit-value
            map-options
            fill-input
            clearable
            new-value-mode="add"
          />
        </div>
        <div align="right" class="q-mr-md">
          <q-btn
            label="Extract"
            color="primary"
            :loading="utils.loading"
            @click="confirmAction"
          />
        </div>
      </q-card-section>

      <q-card-section v-if="data.rows?.length > 0" class="row items-center">
        <q-table
          class="col-12 q-pa-md"
          dense
          :rows="data.rows"
          :columns="daExtraction_columns"
          row-key=""
          :filter="utils.filter"
          :rows-per-page-options="[5, 10, 15, 20, 30, 40, 50]"
          no-data-label="No Records Available."
        >
          <template v-slot:top>
            <p class="text-subtitle1">For Disciplinary Action</p>
            <q-space />
            <q-btn-dropdown
              class="col-xs-12 col-md-2 q-pa-sm"
              color="primary"
              label="Actions"
              auto-close
            >
              <q-list class="q-pa-sm" align="left" style="font-size: medium">
                <q-item clickable @click="generateExcelOnExtractedData">
                  <q-item-section avatar>
                    <q-avatar icon="archive" color="green" text-color="white" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>Download as Excel</q-item-label>
                  </q-item-section>
                </q-item>
                <q-item clickable @click="printExtractedData">
                  <q-item-section avatar>
                    <q-avatar icon="print" color="primary" text-color="white" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>Download as PDF</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-btn-dropdown>

            <q-input
              class="col-xs-12 col-md-2 q-pa-sm"
              outlined
              dense
              debounce="300"
              v-model="utils.filter"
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
                flat
                icon="print"
                @click="() => printFinalizedDTR(props.row)"
              >
                <q-tooltip>Print Finalized DTR</q-tooltip>
              </q-btn>
              <q-btn
                dense
                flat
                icon="visibility"
                @click="() => extractFiledApplications(props.row)"
              >
                <q-tooltip>View Filing Requests</q-tooltip>
              </q-btn>
              <q-btn
                dense
                flat
                icon="arrow_outward"
                @click="() => console.log(props.row)"
              >
                <q-tooltip>Generate Memo</q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <FilingRequestsDialog :dialog="filingsDialog" />
    <LoadingComponent :isSubmitting="utils.loading" />
  </q-dialog>
</template>
