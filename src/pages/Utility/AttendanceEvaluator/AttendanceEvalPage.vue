;
<script setup>
import moment from "moment";
import {
  shortenDate,
  makeDateReadable,
  newDateTime,
} from "src/hooks/dateTimeFormatter";
import { onMounted, ref, reactive } from "vue";
import ButtonSelection from "src/components/AttendanceEvaluator/ButtonSelection.vue";
import {
  columns,
  months,
  obCols,
  pendLeave,
  uneditObCols,
  timeIDCols,
  timeIData,
  leaveColumns,
  obDataColumns,
  otColumns,
} from "../AttendanceEvaluator/constants/columns";
import placeholder from "src/assets/placeholder.png";
import { styles } from "./constants/colors";
import { formatDate } from "src/hooks/convertDateToDay";
import { fetchData, fetchAllPendings, fetchDTR } from "./functions/fetching";
import { SessionStorage, useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useExtractDtrFetch } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";
import EditingOfLogs from "src/components/AttendanceEvaluator/EditingOfLogs.vue";
import UnextractedEmployees from "src/components/AttendanceEvaluator/UnextractedEmployees.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import AttendanceEvaluatorProfilePanel from "src/components/AttendanceEvaluator/AttendanceEvaluatorProfilePanel.vue";
import AttendanceEvaluatorDtrTable from "src/components/AttendanceEvaluator/AttendanceEvaluatorDtrTable.vue";

const { info, handleOnchangeBranch, fetchBranches, fetchTimeIds } = fetchData();
const {
  info: pendingFilings,
  employee_info,
  fetchPendings,
  fetchEmployeeDetails,
} = fetchAllPendings();

///

///
const extractStore = useExtractDtrFetch();

const editLogs = ref(false);
const $q = useQuasar();
const empSearch = ref([]);
const brSearch = ref([]);
const leaveData = ref([]);
const fileColumns = ref([]);
const disbExtract = ref(true);
const editTime = ref(true);
const editRemarks = ref(false);
const editingOfDateTime = ref("");
const editType = ref("");
const extractType = ref();
const confirm = ref(false);
const colSel = ref();
const pending = ref(false);
const editTable = ref(false);
const employeePayFreq = ref("Monthly");
const employeeStatus = ref("Active");
const timeIdSearch = ref([]);
const selectedBranch = ref();
const loading = ref(false);
const imgload = ref(false);
const currEmp = ref([]);
const selectedRow = ref(null);
const selectedType = ref("");

const currentTimeID = ref(0);

const selectedMonth = ref(
  months[parseFloat(new Date().getMonth().toLocaleString()).toLocaleString()]
);

const selectedYear = ref(new Date().getFullYear());
const subOBRows = ref([]);
const subRows = ref([]);
const cols = ref([]);
const rows = ref([]);
const isLoading = ref(false);
const hide = ref(true);
const subCols = ref([]);
const userLoggedIn = SessionStorage.getItem("auth-store");
const selectedEmployee = ref();
const empImg = ref(placeholder);
const currentEmployee = ref(null);
const TimeIdRange = ref({ date_from: "", date_to: "" });
const is_finalized = ref(0);
const { openBlobUrl } = usePrintBlob();
const { notifyError } = useAsyncAction();

const data = {
  UserID: userLoggedIn,
  EmpID: "",
  trdate: "",
  Remarks: "",
};

const updateRemarks = reactive(data);

const editLogsInit = {
  rows: [],
  show: false,
  employee: employee_info.EmpID,
  month: selectedMonth.value.value,
  year: selectedYear.value,
};

const massEditOfLogs = reactive(editLogsInit);

const showUnExtracted = reactive({
  show: false,
  rows: [],
});

const InputedRange = ref();

const onChangeParams = async () => {
  currentEmployee.value = null;
  selectedEmployee.value = null;
  selectedBranch.value = null;
  info.employees = [];
  rows.value = [];
  empImg.value = "";
  info.employee_state = true;
};

const saveOrUpdateRemarks = async (data) => {
  isLoading.value = true;
  const formData = {
    ...data,
  };
  editRemarks.value = false;
  try {
    const response = await extractStore.updateRemarks(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    const index = rows.value.findIndex((dtr) => dtr.trdate == formData.trdate);

    rows.value[index]["Remarks"] = formData.Remarks;
    editRemarks.value = false;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  isLoading.value = false;
};

const updateTimeID = async (data, type) => {
  isLoading.value = true;
  pending.value = false;
  const formData = {
    TimeID: currentTimeID.value,
    EmpID: data.empid,
    UserID: userLoggedIn,
  };

  try {
    let response;
    if (type == "Range") {
      response = await extractStore.updateRangeTimeID({
        ...formData,
        date_from:
          typeof TimeIdRange.value === "object"
            ? TimeIdRange.value.from
            : TimeIdRange.value,
        date_to:
          typeof TimeIdRange.value === "object"
            ? TimeIdRange.value.to
            : TimeIdRange.value,
      });
    } else if (type == "Single") {
      response = await extractStore.updateSingleTimeID({
        ...formData,
        trdate: data.trdate,
      });
    }

    $q.notify({
      type: "positive",
      message: `${
        response?.data.message + " " + "Re-Extracting Data, Please Wait..."
      }`,
    });

    const extractedDtr = await fetchDTR(
      selectedEmployee.value,
      selectedMonth.value.value,
      selectedYear.value,
      userLoggedIn
    );

    if (extractedDtr.rows.length > 0) {
      rows.value = extractedDtr.rows;
      is_finalized.value = extractedDtr.is_finalized;
    }

    selectedRow.value = null;
    selectedType.value = "";
    pending.value = false;
    //employee_info = [];

    // employee_info.EmpID = "";
    // employee_info.Fname = "";
    // employee_info.Lname = "";
    // employee_info.Wname = "";
    // employee_info.LevelID = "";
    // employee_info.Division = "";
    // employee_info.dHired = "";
    // employee_info.eRem = "";
    // employee_info.separateDate = "";
    // employee_info.Sex = "";
    // employee_info.TimeID = "";
    // employee_info.PayFreq = "";
    // employee_info.SL = "";
    // employee_info.VL = "";
    // employee_info.EL = "";
    // employee_info.YearsInService = "";

    ///
    InputedRange.value = "";
    currentTimeID.value = "";
    editTime.value = false;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error?.response?.data?.message ||
        "Something went wrong, please try again"
      }`,
    });
  }

  isLoading.value = false;
};

const onChangeOfBranch = async (e) => {
  is_finalized.value = 0;
  loading.value = true;
  currentEmployee.value = null;
  selectedEmployee.value = null;
  await handleOnchangeBranch(employeeStatus.value, e, employeePayFreq.value);
  empSearch.value = info.employees;

  if (info.employees.length == 0) {
    $q.notify({
      type: "negative",
      message: `No Employees Found.`,
    });
  }
};

const onChangeOfEmployee = async (e) => {
  disbExtract.value = false;
};

cols.value = columns;

const getImage = (empid) => {
  return new Promise((resolve, reject) => {
    const filetype = [".png", ".jpg", ".jpeg"];
    let foundUrl = false;

    const checkNextImage = (index) => {
      if (index >= filetype.length || foundUrl) {
        // If foundUrl is true or we've checked all file types, resolve with the result
        if (foundUrl) {
          resolve(img_val);
        } else {
          reject("Image not found");
        }
        return;
      }

      const type = filetype[index];
      const sample = "http://172.28.1.2/photo/" + empid + type;
      const img = new Image();
      img.src = sample;

      img.onload = function () {
        foundUrl = true;
        resolve(sample);
      };

      img.onerror = function () {
        checkNextImage(index + 1); // Check the next file type
      };
    };

    // Start checking images
    checkNextImage(0);
  });
};

const mainClick = async () => {
  isLoading.value = true;

  try {
    const extractedDtr = await fetchDTR(
      selectedEmployee.value,
      selectedMonth.value.value,
      selectedYear.value,
      userLoggedIn
    );

    if (extractedDtr.rows.length > 0) {
      //add ee id
      massEditOfLogs.employee = selectedEmployee.value;
      rows.value = extractedDtr.rows;
      is_finalized.value = extractedDtr.is_finalized;
      cols.value[0].label = selectedMonth.value.short;
      await fetchPendings(
        selectedEmployee.value,
        selectedMonth.value.value,
        selectedYear.value,
        extractType.value,
        selectedBranch.value
      );

      const employee = await fetchEmployeeDetails(selectedEmployee.value);

      getImage(selectedEmployee.value)
        .then((url) => {
          empImg.value = url;
          return;
        })
        .catch((error) => {
          return "";
        });
    }
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error}`,
    });
    rows.value = [];
  }

  isLoading.value = false;
};

const subClick = async (type) => {
  extractType.value = type;

  switch (extractType.value) {
    case "OB":
      subOBRows.value = pendingFilings.pending_ob;
      subCols.value = uneditObCols;
      subRows.value = pendingFilings.unedited_ob;
      break;
    case "BL":
      subCols.value = pendLeave;
      subRows.value = pendingFilings.pending_bl;
      break;
    case "PL":
    case "ML":
      subCols.value = pendLeave;
      subRows.value = pendingFilings.pending_pml;
      break;
    case "EL":
      subCols.value = pendLeave;
      subRows.value = pendingFilings.pending_el;
      break;
    case "SL":
      subCols.value = pendLeave;
      subRows.value = pendingFilings.pending_sl;
      break;
    case "VL":
      subCols.value = pendLeave;
      subRows.value = pendingFilings.pending_vl;
      break;
    case "TID":
      subCols.value = timeIDCols;
      subRows.value = timeIData;
      break;
    case "Logs":
      massEditOfLogs.show = true;
      massEditOfLogs.rows = rows.value.map((i) => ({
        UserID: userLoggedIn,
        empid: i.empid,
        in1: i.in1
          ? moment(i.in1).format("YYYY-MM-DD hh:mm A")
          : i.trdate + "hh:mm xm",
        out1: i.out1
          ? moment(i.out1).format("YYYY-MM-DD hh:mm A")
          : i.trdate + "hh:mm xm",
        in2: i.in2
          ? moment(i.in2).format("YYYY-MM-DD hh:mm A")
          : i.trdate + "hh:mm xm",
        out2: i.out2
          ? moment(i.out2).format("YYYY-MM-DD hh:mm A")
          : i.trdate + "hh:mm xm",
        trdate: i.trdate,
        editedin1: false,
        editedout1: false,
        editedin2: false,
        editedout2: false,
        month: selectedMonth.value.value,
        year: selectedYear.value,
      }));
      break;
    default:
      break;
  }

  if (extractType.value != "Logs") {
    pending.value = true;
  }
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "employees":
        info.employees = empSearch.value.filter(
          (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "branches":
        info.branches = brSearch.value.filter(
          (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "timeid":
        info.timeid = timeIdSearch.value.filter(
          (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      default:
        break;
    }
  });
};

const onHide = () => {
  hide.value = !hide.value;
};

const getRange = () => {
  if (typeof TimeIdRange.value === "object") {
    InputedRange.value = TimeIdRange.value.from + " - " + TimeIdRange.value.to;
  } else {
    InputedRange.value = TimeIdRange.value;
  }
};

const showData = (columnSelected, tbData) => {
  if (columnSelected == "OT") {
    colSel.value = "Overtime";
    fileColumns.value = otColumns;
    leaveData.value = tbData;
  }
  if (columnSelected == "SUS") {
    colSel.value = "Suspension";
  }
  if (columnSelected == "OB") {
    colSel.value = "Official Business Trip";
    fileColumns.value = obDataColumns;
    leaveData.value = tbData;
  }
  if (columnSelected == "WFH") {
    colSel.value = "Work From Home";
    fileColumns.value = leaveColumns;
    leaveData.value = tbData;
  }
  if (columnSelected == "SL") {
    colSel.value = "Sick Leave";
    fileColumns.value = leaveColumns;
    leaveData.value = tbData;
  }
  if (columnSelected == "VL") {
    colSel.value = "Vacation Leave";
    fileColumns.value = leaveColumns;
    leaveData.value = tbData;
  }
  if (columnSelected == "BL") {
    colSel.value = "Bereavement Leave";
    leaveData.value = tbData;
  }
  if (columnSelected == "EL") {
    colSel.value = "Emergency Leave";
    leaveData.value = tbData;
  }
  editTable.value = true;
};

const selectRowAction = (props, type) => {
  //add val to selected row
  selectedRow.value = props;

  if (type == "Remarks") {
    editRemarks.value = true;
    updateRemarks.Remarks = props.Remarks;
    updateRemarks.EmpID = props.empid;
    updateRemarks.trdate = props.trdate;
  } else {
    editLogs.value = true;
    selectedType.value = type;
    updateRemarks.EmpID = props.empid;
    updateRemarks.trdate = props.trdate;
    editingOfDateTime.value = props[selectedType.value];
  }
};

const updateDateAndTime = async () => {
  const formData = {
    ...updateRemarks,
    new_log:
      editingOfDateTime.value == "" || editingOfDateTime.value == null
        ? null
        : editingOfDateTime.value,
    old_log: selectedRow.value[selectedType.value],
    column: selectedType.value,
  };

  try {
    isLoading.value = true;
    editLogs.value = false;
    let response = await extractStore.updateLogs(formData);

    $q.notify({
      type: "positive",
      message: `${response?.data.message}`,
    });
    editingOfDateTime.value = "";
    selectedRow.value = null;
    selectedType.value = "";
    editLogs.value = false;
    // const extractedDtr = await fetchDTR(
    //   selectedEmployee.value,
    //   selectedMonth.value.value,
    //   selectedYear.value
    // );

    // if (extractedDtr.rows.length > 0) {
    //   rows.value = extractedDtr.rows;
    //   is_finalized.value = extractedDtr.is_finalized;
    // }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "Something went wrong"}`,
    });
  }

  isLoading.value = false;
};

const print = async () => {
  isLoading.value = true;

  const formData = {
    empid: selectedEmployee.value,
    month: selectedMonth.value.value,
    year: selectedYear.value,
  };

  try {
    const response = await extractStore.printAttendanceSheet(formData);
    openBlobUrl(response, "Printing of Daily Time Record");
  } catch (error) {
    notifyError(error);
  }
  isLoading.value = false;
};

const finalizeDTR = async () => {
  const formData = {
    division: selectedBranch.value,
    month: selectedMonth.value.value,
    year: selectedYear.value,
    PayFreq: employeePayFreq.value,
    UserID: userLoggedIn,
  };

  try {
    isLoading.value = true;
    pending.value = false;

    const response = await extractStore.checkDTR(formData);
    if (response?.data.employees.length >= 1) {
      $q.notify({
        type: "negative",
        message: response?.data.message,
      });
      showUnExtracted.show = true;
      showUnExtracted.rows = response?.data.employees;
      isLoading.value = false;
      return;
    }

    const finalizeResponse = await extractStore.finalizeDTR(formData);

    if (finalizeResponse) {
      $q.notify({
        type: "positive",
        message: `DTR for ${formData.division} has been Finalized.`,
      });

      employee_info.EmpID = "";
      employee_info.Fname = "";
      employee_info.Lname = "";
      employee_info.Wname = "";
      employee_info.LevelID = "";
      employee_info.Division = "";
      employee_info.dHired = "";
      employee_info.eRem = "";
      employee_info.separateDate = "";
      employee_info.Sex = "";
      employee_info.TimeID = "";
      employee_info.PayFreq = "";
      employee_info.SL = "";
      employee_info.VL = "";
      employee_info.EL = "";
      employee_info.YearsInService = "";
      is_finalized.value = 0;
      currentEmployee.value = null;
      selectedEmployee.value = null;
      selectedBranch.value = null;
      info.employees = [];
      rows.value = [];
      empImg.value = "";
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error}`,
    });
  }

  isLoading.value = false;
};

onMounted(async () => {
  await fetchBranches();
  await fetchTimeIds();
  brSearch.value = info.branches;
  timeIdSearch.value = info.timeid;
  massEditOfLogs.show = false;
});

const showConfirm = (modalType, data) => {
  // console.log(editType);
  editType.value = modalType;
  confirm.value = true;
  currEmp.value = data;
};

// Reactive state for input values
</script>
<template>
  <LoadingComponent :isSubmitting="isLoading" />
  <EditingOfLogs
    :data="massEditOfLogs"
    :rows="rows"
    :is_finalized="is_finalized"
  />
  <UnextractedEmployees :data="showUnExtracted" />
  <PageWrapper>
    <!-- for editing of time logs -->
    <q-dialog v-model="editLogs">
      <q-card style="width: 100%">
        <div class="row q-pa-sm">
          <div class="col-12 q-pa-md text-bold">
            Editing of Log for {{ makeDateReadable(selectedRow.trdate) }}
          </div>
          <div class="col-12 q-pa-md">
            <q-input
              outline
              :label="'Date and Time'"
              v-model="editingOfDateTime"
            >
              <template v-slot:prepend>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="editingOfDateTime" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>

              <template v-slot:append>
                <q-icon name="access_time" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-time v-model="editingOfDateTime" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-time>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
        </div>
        <div class="q-pa-lg" align="right">
          <q-btn
            label="Update Log"
            color="primary"
            @click="showConfirm('TimeLogs')"
          />
        </div>
      </q-card>
    </q-dialog>
    <!-- end -->
    <q-dialog v-model="pending">
      <q-card style="width: 100%">
        <q-card-section
          v-if="extractType == 'OB'"
          class="q-pa-lg"
          style="font-weight: bold"
        >
          <div class="row">
            Pending {{ extractType }}
            <q-table
              class="col-md-12 col-xs-12 q-mt-sm q-mb-md"
              :rows="subOBRows"
              :columns="obCols"
            >
            </q-table>
            Unedited {{ extractType }}
            <q-table
              class="col-md-12 col-xs-12 q-mt-sm"
              :rows="subRows"
              :columns="subCols"
            >
            </q-table>
          </div>
          <q-card-actions align="right">
            <q-btn flat label="OK" color="primary" v-close-popup />
          </q-card-actions>
        </q-card-section>

        <q-card-section
          v-if="
            extractType != 'OB' &&
            extractType != 'TID' &&
            extractType != 'Finalize' &&
            extractType != 'Logs'
          "
          class="q-pa-lg"
          style="font-weight: bold"
        >
          Pending {{ extractType }}
          <q-table :rows="subRows" :columns="subCols"> </q-table>
          <q-card-actions align="right">
            <q-btn flat label="OK" color="primary" v-close-popup />
          </q-card-actions>
        </q-card-section>

        <q-card-section
          v-else-if="extractType == 'TID'"
          class="q-pa-md"
          style="font-weight: bold"
        >
          <div class="q-px-sm">Change Time ID Details</div>
          <div>
            <q-input
              outlined
              label="Select Date Range"
              dense
              v-model="InputedRange"
              class="col-xs-12 col-lg-2 q-ma-sm"
            >
              <template v-slot:append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="TimeIdRange"
                      @update:model-value="getRange"
                      range
                    >
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
            <q-select
              use-input
              label="Select Time ID"
              dense
              outlined
              class="col-xs-12 col-lg-2 q-ma-sm"
              :options="info.timeid"
              hide-selected
              fill-input
              v-model="currentTimeID"
              @filter="
                (val, update, abort) => filterFn(val, update, abort, 'timeid')
              "
              option-label="label"
              option-value="value"
              emit-value
              map-options
            >
              <template v-slot:no-option>
                <q-item>
                  <q-item-section class="text-black">
                    No results
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
            <q-btn
              flat
              label="Change"
              color="primary"
              @click="showConfirm('BatchTimeId')"
            />
          </div>
        </q-card-section>
        <!-- finalize -->
        <q-card-section
          v-else-if="extractType == 'Finalize'"
          class="q-pa-md"
          style="font-weight: bold"
        >
          <div class="q-pa-sm">
            Are you sure you want to finalize the DTR of
            {{ selectedBranch }} for {{ selectedMonth.label }}?
          </div>
          <div align="right">
            <q-btn flat label="Cancel" color="red" @click="pending = false" />
            <q-btn flat label="Finalize" color="primary" @click="finalizeDTR" />
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
    <q-dialog v-model="editTable">
      <q-card style="max-width: 100%">
        <q-card-section>
          Filed {{ colSel }}
          <q-table
            hide-bottom
            :rows="leaveData"
            :columns="fileColumns"
          ></q-table>
        </q-card-section>
      </q-card>
    </q-dialog>

    <q-dialog v-model="editRemarks">
      <q-card style="width: 100%">
        <div class="q-px-md q-pt-md q-mx-md text-bold">
          Remarks for {{ makeDateReadable(selectedRow.trdate) }}
        </div>
        <q-card-section
          v-if="selectedRow.Remarks == '' || selectedRow.Remarks == null"
        >
          <q-input
            outlined
            type="text"
            class="col-xs-12 col-md-6 q-py-md q-px-md q-pb-md"
            label="Remarks"
            v-model="updateRemarks.Remarks"
          />
          <div align="right">
            <q-btn
              label="Save"
              @click="showConfirm('Remarks')"
              color="primary"
            />
          </div>
        </q-card-section>
        <q-card-section v-else>
          <q-input
            outlined
            type="text"
            class="col-xs-12 col-md-6 q-py-md q-px-md q-pb-md"
            label="Remarks"
            v-model="updateRemarks.Remarks"
          />
          <div align="right">
            <q-btn
              label="Update"
              @click="showConfirm('Remarks')"
              color="primary"
            />
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
    <!-- Confirmation -->

    <q-dialog v-model="confirm" persistent>
      <!-- Remarks -->
      <q-card v-if="editType == 'Remarks'">
        <q-card-section class="row items-center">
          <q-avatar icon="help" color="primary" text-color="white" />
          <span class="q-ml-sm"
            >Are you sure you want to update remarks ?.</span
          >
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="red" v-close-popup />
          <q-btn
            flat
            label="Confirm"
            color="primary"
            v-close-popup
            @click="saveOrUpdateRemarks(updateRemarks)"
          />
        </q-card-actions>
      </q-card>

      <!-- TimeID Batch -->
      <q-card v-if="editType == 'BatchTimeId'">
        <q-card-section class="row items-center">
          <q-avatar icon="help" color="primary" text-color="white" />
          <span class="q-ml-sm"
            >Are you sure you want to update all time ID in range of
            {{
              "(" +
              shortenDate(TimeIdRange.from) +
              ") To (" +
              shortenDate(TimeIdRange.to) +
              ")"
            }}
            ?.</span
          >
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="red" v-close-popup />
          <q-btn
            flat
            label="Confirm"
            color="primary"
            v-close-popup
            @click="
              updateTimeID(
                {
                  empid: selectedEmployee,
                },
                'Range'
              )
            "
          />
        </q-card-actions>
      </q-card>
      <!-- TimeLogs -->
      <q-card v-if="editType == 'TimeLogs'">
        <q-card-section class="row items-center">
          <q-avatar icon="help" color="primary" text-color="white" />
          <span class="q-ml-sm"
            >Are you sure you want to update time logs ?.</span
          >
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="red" v-close-popup />
          <q-btn
            flat
            label="Confirm"
            color="primary"
            v-close-popup
            @click="updateDateAndTime()"
          />
        </q-card-actions>
      </q-card>
      <!-- Time Id Individual -->
      <q-card v-if="editType == 'TimeIdIndi'">
        <q-card-section class="row items-center">
          <q-avatar icon="help" color="primary" text-color="white" />
          <span class="q-ml-sm"
            >Are you sure you want to update time ID ?.</span
          >
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="red" v-close-popup />
          <q-btn
            flat
            label="Confirm"
            color="primary"
            v-close-popup
            @click="updateTimeID(currEmp, 'Single')"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Confirmation -->
    <AttendanceEvaluatorProfilePanel
      :hide="hide"
      :emp-img="empImg"
      :employee-info="employee_info"
      :pending-filings="pendingFilings"
      :info="info"
      :employee-pay-freq="employeePayFreq"
      :employee-status="employeeStatus"
      :selected-month="selectedMonth"
      :selected-year="selectedYear"
      :selected-branch="selectedBranch"
      :selected-employee="selectedEmployee"
      :disb-extract="disbExtract"
      :is-finalized="is_finalized"
      :months="months"
      @toggle-hide="onHide"
      @update:employee-pay-freq="employeePayFreq = $event"
      @update:employee-status="employeeStatus = $event"
      @update:selected-month="selectedMonth = $event"
      @update:selected-year="selectedYear = $event"
      @update:selected-branch="selectedBranch = $event"
      @update:selected-employee="selectedEmployee = $event"
      @reset-params="onChangeParams"
      @change-branch="onChangeOfBranch"
      @change-employee="onChangeOfEmployee"
      @filter-options="({ val, update, abort, type }) => filterFn(val, update, abort, type)"
      @main-click="mainClick"
      @sub-click="subClick"
    />
    <AttendanceEvaluatorDtrTable
      :rows="rows"
      :cols="cols"
      :current-time-id="currentTimeID"
      :time-id-options="info.timeid"
      @print="print"
      @update:current-time-id="currentTimeID = $event"
      @filter-timeid="({ val, update, abort, type }) => filterFn(val, update, abort, type)"
      @select-row-action="({ row, type }) => selectRowAction(row, type)"
      @show-data="({ type, data }) => showData(type, data)"
      @show-confirm="({ type, row }) => showConfirm(type, row)"
    />
  </PageWrapper>
</template>

<style scoped>
.outlined-input {
  background-color: transparent;
  /* Transparent background */
  border: 0.1mm solid #000000;
  /* Solid border with desired color */
  padding: 0.5em;
  /* Padding for spacing */
  border-radius: 4px;
  /* Optional: rounded corners */
  font-size: 1em;
  /* Adjust font size as needed */
  color: #000000;
  /* Text color */
  outline: none;
  /* Remove default outline */
  transition: border-color 0.3s, box-shadow 0.3s;
  /* Smooth transition for focus effect */
  margin: 5px;
}
</style>
