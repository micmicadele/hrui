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

    const { responseURL } = response?.request;

    // forms
    if (responseURL) {
      window.open(
        responseURL,
        "Printing of Daily Time Record",
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}.`,
    });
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
    <div class="q-py-xs" style="max-width: 100%">
      <q-expansion-item
        dense
        class="shadow-1 overflow-hidden"
        style="border-radius: 4px"
        icon="person"
        label="Profile"
        header-class="bg-blue-7 text-white"
        expand-icon-class="text-white"
        @update:model-value="onHide"
        hide-expand-icon
      >
        <template v-slot:header v-if="hide">
          <table align="left">
            <tr>
              <td :loading="imgload">
                <q-img
                  class="q-ma-sm"
                  :src="empImg"
                  spinner-color="white"
                  style="border-radius: 300px; width: 50px; height: 50px"
                />
              </td>
              <td>
                <p style="font-size: small">
                  {{ employee_info?.Wname + " - " + employee_info?.EmpID }}
                </p>
              </td>
            </tr>
          </table>
          <table align="center" v-if="$q.screen.gt.xs">
            <tr>
              <td>
                <p
                  class="q-ma-sm q-pa-sm"
                  style="
                    background-color: rgb(13, 181, 223);
                    font-size: small;
                    color: black;
                    font-weight: bold;
                    border-radius: 5px;
                  "
                >
                  <q-icon name="sick" size="20px"></q-icon> SL CREDITS:
                  {{ employee_info.SL }}
                </p>
              </td>
              <td>
                <p
                  class="q-ma-sm q-pa-sm"
                  style="
                    background-color: rgb(84, 146, 251);
                    font-size: small;
                    color: black;
                    font-weight: bold;
                    border-radius: 5px;
                  "
                >
                  <q-icon name="cottage" size="20px"></q-icon> VL CREDITS:
                  {{ employee_info.VL }}
                </p>
              </td>
              <td>
                <p
                  class="q-ma-sm q-pa-sm"
                  style="
                    background-color: rgb(13, 181, 223);
                    font-size: small;
                    color: black;
                    font-weight: bold;
                    border-radius: 5px;
                  "
                >
                  <q-icon name="health_and_safety" size="20px"></q-icon>EL
                  ENTERED:
                  {{ employee_info.EL == 0 ? "" : employee_info.EL }}
                </p>
              </td>
              <td>
                <p
                  class="q-ma-sm q-pa-sm bg-blue"
                  style="
                    font-size: small;
                    color: black;
                    font-weight: bold;
                    border-radius: 5px;
                  "
                >
                  <q-icon name="hotel" size="20px"></q-icon> REST DAY
                </p>
              </td>
              <td>
                <p
                  class="q-ma-sm q-pa-sm bg-yellow"
                  style="
                    font-size: small;
                    color: black;
                    font-weight: bold;
                    border-radius: 5px;
                  "
                >
                  <q-icon name="redeem" size="20px"></q-icon> HOLIDAY
                </p>
              </td>
              <td>
                <p
                  class="q-ma-sm q-pa-sm bg-orange"
                  style="
                    font-size: small;
                    color: black;
                    font-weight: bold;
                    border-radius: 5px;
                  "
                >
                  <q-icon name="night_shelter" size="20px"></q-icon> REST DAY +
                  HOLIDAY
                </p>
              </td>
              <td>
                <p
                  class="q-ma-sm q-pa-sm bg-red"
                  style="
                    font-size: small;
                    color: black;
                    font-weight: bold;
                    border-radius: 5px;
                  "
                >
                  <q-icon name="person_off" size="20px"></q-icon> WORK
                  SUSPENSION
                </p>
              </td>
              <td>
                <p
                  class="q-ma-sm q-pa-sm bg-brown-5"
                  style="
                    font-size: small;
                    color: black;
                    font-weight: bold;
                    border-radius: 5px;
                  "
                >
                  <q-icon name="timer_off" size="20px"></q-icon> EARLY DISMISSAL
                </p>
              </td>
              <td>
                <p
                  class="q-ma-sm q-pa-sm bg-green"
                  style="
                    font-size: small;
                    color: black;
                    font-weight: bold;
                    border-radius: 5px;
                  "
                >
                  <q-icon name="restaurant" size="20px"></q-icon> OFFICIAL
                  BUSINESS LUNCH
                </p>
              </td>
            </tr>
          </table>
        </template>

        <q-card>
          <q-card-section>
            <div class="row justify-center">
              <div class="row col-xs-12">
                <q-select
                  dense
                  outlined
                  class="col-xs-12 col-lg-1 q-ma-sm"
                  :options="info.pay_freq"
                  label="Pay Frequency"
                  v-model="employeePayFreq"
                  @update:model-value="() => onChangeParams()"
                  option-label="label"
                  option-value="value"
                  emit-value
                />
                <q-select
                  dense
                  outlined
                  class="col-xs-12 col-lg-1 q-ma-sm"
                  :options="info.eRem"
                  label="Employee Status"
                  v-model="employeeStatus"
                  @update:model-value="() => onChangeParams()"
                  option-label="label"
                  option-value="value"
                  emit-value
                />
                <q-select
                  dense
                  outlined
                  class="col-xs-12 col-lg-1 q-ma-sm"
                  :options="months"
                  label="Select Month"
                  v-model="selectedMonth"
                  map-options
                  option-label="label"
                  option-value="value"
                />
                <q-select
                  dense
                  outlined
                  class="col-xs-12 col-lg-2 q-ma-sm"
                  :options="[
                    { label: +selectedYear - 1, value: +selectedYear - 1 },
                    { label: +selectedYear, value: +selectedYear },
                    { label: +selectedYear + 1, value: +selectedYear + 1 },
                  ]"
                  label="Year"
                  v-model="selectedYear"
                  option-label="label"
                  option-value="value"
                  emit-value
                  map-options
                />
                <q-select
                  use-input
                  label="Select Branch"
                  dense
                  outlined
                  class="col-xs-12 col-lg-2 q-ma-sm"
                  @update:model-value="(e) => onChangeOfBranch(e)"
                  :options="info.branches"
                  hide-selected
                  fill-input
                  v-model="selectedBranch"
                  @filter="
                    (val, update, abort) =>
                      filterFn(val, update, abort, 'branches')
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

                <q-select
                  :readonly="info.employee_state"
                  use-input
                  label="Select Employee"
                  dense
                  outlined
                  class="col-xs-12 col-lg-2 q-ma-sm"
                  :options="info.employees"
                  hide-selected
                  fill-input
                  v-model="selectedEmployee"
                  @update:model-value="onChangeOfEmployee()"
                  @filter="
                    (val, update, abort) =>
                      filterFn(val, update, abort, 'employees')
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

                <ButtonSelection
                  class="col-xs-12 col-lg bg-blue-7 q-ma-sm"
                  :state="disbExtract"
                  :data="pendingFilings"
                  :mainFunction="mainClick"
                  :subFunction="subClick"
                  :is_finalized="is_finalized"
                />
              </div>
            </div>

            <div class="row">
              <table class="col-xs-12 col-sm-6 col-md-1" align="left">
                <tr class="align-center">
                  <td align="center">
                    <q-img
                      class="q-pa-xs"
                      :src="empImg"
                      spinner-color="white"
                      style="border-radius: 150px; width: 200px; height: 200px"
                    />
                  </td>
                </tr>
              </table>
              <table class="col-xs-12 col-sm-6 col-md-3" align="left">
                <tr>
                  <td>
                    <div
                      v-if="$q.screen.gt.md"
                      class="row items-start example-container"
                    >
                      <div
                        class="example-cell text-weight-bold"
                        tabindex="0"
                        style="
                          font-size: 14px;
                          border-radius: 10%;
                          background-color: black;
                          color: white;
                        "
                      >
                        {{ employee_info?.EmpID ? employee_info?.EmpID : "-" }}
                      </div>
                      &nbsp;
                      <div
                        class="example-cell"
                        tabindex="0"
                        style="font-size: 14px"
                      >
                        {{
                          employee_info?.Wname
                            ? " - " + employee_info?.Wname
                            : "-"
                        }}
                      </div>
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
                      <div
                        class="example-cell text-weight-bold"
                        tabindex="0"
                        style="
                          font-size: 14px;
                          border-radius: 10%;
                          background-color: black;
                          color: white;
                        "
                      >
                        {{ employee_info?.EmpID ? employee_info?.EmpID : "-" }}
                      </div>
                      &nbsp;
                      <div
                        class="example-cell"
                        tabindex="0"
                        style="font-size: 14px"
                      >
                        {{
                          employee_info?.Wname
                            ? " - " + employee_info?.Wname
                            : "-"
                        }}
                      </div>
                    </div>
                    <br />
                    <div
                      v-if="$q.screen.gt.md"
                      class="row items-start example-container"
                      style="font-size: 14px"
                    >
                      {{ employee_info?.Positn ? employee_info?.Positn : "-" }}
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
                      {{ employee_info?.Positn ? employee_info?.Positn : "-" }}
                    </div>
                    <br />
                    <div
                      v-if="$q.screen.gt.md"
                      style="font-size: 16px"
                      class="row items-start example-container"
                    >
                      {{
                        employee_info?.dHired
                          ? shortenDate(employee_info?.dHired)
                          : "-"
                      }}
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
                      {{
                        employee_info?.dHired
                          ? shortenDate(employee_info?.dHired)
                          : "-"
                      }}
                    </div>
                    <br />
                    <div
                      v-if="$q.screen.gt.md"
                      style="font-size: 14px"
                      class="text-weight-bold row items-start example-container"
                    >
                      {{
                        employee_info?.YearsInService
                          ? employee_info?.YearsInService
                          : "-"
                      }}
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
                      {{
                        employee_info?.YearsInService
                          ? employee_info?.YearsInService
                          : "-"
                      }}
                    </div>
                  </td>
                </tr>
              </table>
              <table
                class="col-xs-12 col-sm-12 col-md-6 col-lg-4"
                align="center"
              >
                <tr>
                  <td style="font-weight: bold" align="center">
                    <div
                      class="q-mx-sm q-pa-xs"
                      style="
                        border-radius: 10%;
                        background-color: rgb(13, 181, 223);
                        color: white;
                        font-size: 20px;
                      "
                    >
                      <p><q-icon name="sick" size="20px"></q-icon></p>
                      <p align="center" style="font-size: 25px">
                        {{ employee_info?.SL ? employee_info?.SL : "-" }}
                      </p>
                      <q-separator />
                      SL CREDITS
                    </div>
                  </td>
                  <td style="font-weight: bold" align="center">
                    <div
                      class="q-mx-sm q-pa-xs"
                      style="
                        border-radius: 10%;
                        background-color: rgb(84, 146, 251);
                        color: white;
                        font-size: 20px;
                      "
                    >
                      <p><q-icon name="cottage" size="20px"></q-icon></p>
                      <p align="center" style="font-size: 25px">
                        {{ employee_info?.VL ? employee_info?.VL : "-" }}
                      </p>
                      <q-separator />
                      VL CREDITS
                    </div>
                  </td>
                  <td style="font-weight: bold" align="center">
                    <div
                      class="q-mx-sm q-pa-xs"
                      style="
                        border-radius: 10%;
                        background-color: rgb(13, 181, 223);
                        color: white;
                        font-size: 20px;
                      "
                    >
                      <p>
                        <q-icon name="health_and_safety" size="20px"></q-icon>
                      </p>
                      <p align="center" style="font-size: 25px">
                        {{ employee_info?.EL ? employee_info?.EL : "--" }}
                      </p>
                      <q-separator />
                      EL ENTERED
                    </div>
                  </td>
                </tr>
              </table>

              <table class="col-xs-12 col-sm-12 col-md-12 col-lg q-ma-xs">
                <tr>
                  <td style="font-weight: bold">
                    <p class="q-pa-xs bg-blue" align="left">
                      <q-icon name="hotel" size="20px"></q-icon>
                      REST DAY
                    </p>
                    <p class="q-pa-xs bg-yellow" align="left">
                      <q-icon name="redeem" size="20px"></q-icon>
                      HOLIDAY
                    </p>
                    <p class="q-pa-xs bg-orange" align="left">
                      <q-icon name="night_shelter" size="20px"></q-icon>
                      REST DAY + HOLIDAY
                    </p>
                    <p class="q-pa-xs bg-red" align="left">
                      <q-icon name="person_off" size="20px"></q-icon> WORK
                      SUSPENSION
                    </p>
                    <p class="q-pa-xs bg-brown-5" align="left">
                      <q-icon name="timer_off" size="20px"></q-icon> EARLY
                      DISMISSAL
                    </p>
                    <p class="q-pa-xs bg-green" align="left">
                      <q-icon name="restaurant" size="20px"></q-icon> OFFICIAL
                      BUSINESS LUNCH
                    </p>
                  </td>
                </tr>
              </table>
            </div>
          </q-card-section>
        </q-card>
      </q-expansion-item>
    </div>
    <q-table
      class="text-subtitle1"
      dense
      :rows="rows"
      :columns="cols"
      :rows-per-page-options="[0, 0]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          v-if="rows.length > 0"
          dense
          flat
          icon="print"
          label="Print"
          color="primary"
          @click="print()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Print DTR
          </q-tooltip>
        </q-btn>
      </template>
      <template v-slot:body="props">
        <q-tr :props="props" :class="styles(props.row)">
          <q-td
            key="trdate"
            :props="props"
            @click="selectRowAction(props.row, 'Remarks')"
          >
            <div class="row">
              <div class="col-4 q-mx-sm">
                {{ formatDate(props.row.trdate) }}
              </div>
              <div
                class="col-4"
                v-if="props.row.Remarks !== null && props.row.Remarks !== ''"
              >
                <q-badge color="black">
                  <q-icon name="chat_bubble" color="white" />
                </q-badge>
              </div>
            </div>
          </q-td>
          <!-- TIME LOGS START -->

          <q-td
            :props="props"
            key="in"
            @click="selectRowAction(props.row, 'in1')"
          >
            {{ props.row?.in1 ? newDateTime(props.row.in1) : "--:--" }}
          </q-td>

          <q-td
            key="out"
            :props="props"
            @click="selectRowAction(props.row, 'out1')"
          >
            {{ props.row?.out1 ? newDateTime(props.row.out1) : "--:--" }}
          </q-td>

          <q-td
            key="in2"
            :props="props"
            @click="selectRowAction(props.row, 'in2')"
          >
            {{ props.row?.in2 ? newDateTime(props.row.in2) : "--:--" }}
          </q-td>

          <q-td
            key="out2"
            :props="props"
            @click="selectRowAction(props.row, 'out2')"
          >
            {{ props.row?.out2 ? newDateTime(props.row.out2) : "--:--" }}
          </q-td>
          <!-- TIME LOGS END -->
          <q-td
            key="late"
            :props="props"
            v-bind:class="props.row?.late ? 'text-red' : 'text-black'"
            >{{ props.row?.late ? props.row.late + "m" : "-" }}</q-td
          >

          <q-td
            key="ut"
            :props="props"
            v-bind:class="props.row?.ut ? 'text-red' : 'text-black'"
            >{{ props.row?.ut ? props.row.ut + "m" : "-" }}</q-td
          >

          <q-td
            class="text-weight-bolder"
            v-bind:class="props.row?.absent ? 'text-red' : 'text-black'"
            key="absent"
            :props="props"
            >{{ props.row?.absent ? props.row.absent + "d" : "-" }}</q-td
          >

          <q-td>{{ props.row?.sus ? props.row.sus + "d" : "-" }}</q-td>

          <q-td
            key="ob"
            :props="props"
            v-if="props.row.ob != 0"
            @click="showData('OB', props.row.obInfo)"
            >{{ props.row?.ob ? props.row.ob + "d" : "-" }}</q-td
          >
          <q-td v-else>{{ props.row?.ob ? props.row.ob + "d" : "-" }}</q-td>

          <q-td
            key="ot"
            :props="props"
            v-if="props.row.ot != 0"
            @click="showData('OT', props.row.otInfo)"
            >{{ props.row?.ot ? props.row.ot + "m" : "-" }}</q-td
          >
          <q-td v-else>{{ props.row?.ot ? props.row.ot + "m" : "-" }}</q-td>

          <q-td key="otcode" :props="props">{{
            props.row?.otcode ? props.row.otcode : "-"
          }}</q-td>
          <q-td key="nd" :props="props">{{
            props.row?.nd ? props.row.nd + "m" : "-"
          }}</q-td>

          <q-td
            key="sl"
            :props="props"
            v-if="props.row.sl != 0"
            @click="showData('SL', props.row.slInfo)"
            >{{ props.row?.sl ? props.row.sl + "d" : "-" }}</q-td
          >
          <q-td
            v-else-if="props.row.noSL == 1"
            @click="showData('SL', props.row.slInfo)"
          >
            <q-avatar
              size="sm"
              color="warning"
              icon="warning"
              text-color="white"
            >
              <q-tooltip> Exhausted SL </q-tooltip></q-avatar
            >
          </q-td>
          <q-td v-else>{{ props.row?.sl ? props.row.sl + "d" : "-" }}</q-td>

          <q-td
            key="vl"
            :props="props"
            v-if="props.row.vl != 0"
            @click="showData('VL', props.row.vlInfo)"
            >{{ props.row?.vl ? props.row.vl + "d" : "-" }}</q-td
          >
          <q-td
            v-else-if="props.row.noVL == 1"
            @click="showData('VL', props.row.vlInfo)"
          >
            <q-avatar
              size="sm"
              color="warning"
              icon="warning"
              text-color="white"
            >
              <q-tooltip> Exhausted VL </q-tooltip></q-avatar
            >
          </q-td>
          <q-td v-else>{{ props.row?.vl ? props.row.vl + "d" : "-" }}</q-td>

          <q-td key="bl" :props="props">{{
            props.row?.bl ? props.row.bl + "d" : "-"
          }}</q-td>
          <q-td key="pml" :props="props">{{
            props.row?.pml ? props.row.pml + "d" : "-"
          }}</q-td>
          <q-td key="mcl" :props="props">{{
            props.row?.mcl ? props.row.mcl + "d" : "-"
          }}</q-td>
          <q-td
            key="el"
            :props="props"
            v-if="props.row.el != 0"
            @click="showData('EL', props.row.elInfo)"
            >{{ props.row?.el ? props.row.el + "d" : "-" }}</q-td
          >
          <q-td
            v-else-if="props.row.noEL == 1"
            @click="showData('EL', props.row.elInfo)"
          >
            <q-avatar
              size="sm"
              color="warning"
              icon="warning"
              text-color="white"
            >
              <q-tooltip> Exhausted EL </q-tooltip></q-avatar
            >
          </q-td>
          <q-td v-else>{{ props.row?.el ? props.row.el + "d" : "-" }}</q-td>

          <q-td
            key="wfh"
            :props="props"
            v-if="props.row.wfh != 0"
            @click="showData('WFH', props.row.wfhInfo)"
            >{{ props.row?.wfh ? props.row.wfh + "d" : "-" }}</q-td
          >
          <q-td v-else>{{ props.row?.wfh ? props.row.wfh + "d" : "-" }}</q-td>

          <q-td key="timeid" :props="props">
            <q-badge color="positive">
              {{ props.row?.timeid ? props.row.timeid : "-" }}
            </q-badge>

            <q-popup-edit v-model="currentTimeID">
              {{ makeDateReadable(props.row.trdate) }}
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
                @click="showConfirm('TimeIdIndi', props.row)"
              />
              <!-- <q-btn
                flat
                label="Change"
                color="primary"
                @click="updateTimeID(props.row, 'Single')"
              /> -->
              <q-btn label="Cancel" color="primary" flat v-close-popup />
            </q-popup-edit>
          </q-td>
        </q-tr>
      </template>
    </q-table>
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
