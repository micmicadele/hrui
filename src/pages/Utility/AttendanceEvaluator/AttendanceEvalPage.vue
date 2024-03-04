;
<script setup>
import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import { onMounted, ref, reactive } from "vue";
import ButtonSelection from "src/components/AttendanceEvaluator/ButtonSelection.vue";
import {
  columns,
  months,
  obCols,
  pendLeave,
  uneditObCols,
  timeIDCols,
  rowsData,
  timeIData,
} from "../AttendanceEvaluator/constants/columns";
import placeholder from "src/assets/placeholder.png";
import { subColsDy } from "src/hooks/dynamicColums";
import { formatDate } from "src/hooks/convertDateToDay";
import { fetchData, fetchAllPendings } from "./functions/fetching";
import { SessionStorage } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { returnImage } from "src/hooks/checkImage";
const { info, handleOnchangeBranch, fetchBranches, fetchTimeIds } = fetchData();
const {
  info: pendingFilings,
  employee_info,
  fetchPendings,
  fetchEmployeeDetails,
} = fetchAllPendings();

const editNow = ref(false);

const empSearch = ref([]);
const brSearch = ref([]);
const disbExtract = ref(true);
const editTime = ref(true);
const extractType = ref();
const pending = ref(false);
const employeePayFreq = ref("Monthly");
const employeeStatus = ref("Active");
const timeIdSearch = ref([]);
////

///
const selectedBranch = ref();
const selectedTimeId = ref([]);
const loading = ref(false);
const imgload = ref(false);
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
const InputedRange = ref();
const onChangeParams = async () => {
  currentEmployee.value = null;
  selectedEmployee.value = null;
  selectedBranch.value = null;
  info.employees = [];

  info.employee_state = true;
};

// const editTimeID = () => {
//   extractType.value = "TID";
//   subCols.value = timeIDCols;
//   subRows.value = timeIData;
//   pending.value = true;
// };

const changeTimeID = () => {
  if (editTime.value == false) {
    editTime.value = true;
    console.log(editTime.value);
    return;
  }
  if (editTime.value == true) {
    editTime.value = false;
    console.log(editTime.value);
    return;
  }
};

const onChangeOfBranch = async (e) => {
  loading.value = true;
  currentEmployee.value = null;
  selectedEmployee.value = null;
  await handleOnchangeBranch(employeeStatus.value, e, employeePayFreq.value);
  empSearch.value = info.employees;
  console.log(info.employees);
  setTimeout(() => {
    loading.value = false;
  }, 1000);
};

const onChangeOfEmployee = async (e) => {
  disbExtract.value = false;
};

rows.value = rowsData;
cols.value = columns;

const mainClick = async () => {
  // state.value = true;
  isLoading.value = true;
  // state.value = false;
  cols.value[0].label = selectedMonth.value.short;
  await fetchPendings(
    selectedEmployee.value,
    selectedMonth.value.value,
    selectedYear.value,
    extractType.value
  );
  await fetchEmployeeDetails(selectedEmployee.value);

  console.log(await fetchEmployeeDetails(selectedEmployee.value));
  const url = "http://172.28.1.2/photo/" + selectedEmployee.value + ".png";

  const filetype = [".png", ".jpg", ".jpeg"];

  filetype.forEach((type) => {
    const sample = "http://172.28.1.2/photo/" + selectedEmployee.value + type;
    const img = new Image();
    img.src = sample;

    img.onload = function () {
      empImg.value = sample;
    };

    img.onerror = function () {};
  });
  isLoading.value = false;
};

const subClick = async (type) => {
  extractType.value = type;

  if (extractType.value == "OB") {
    subOBRows.value = pendingFilings.pending_ob;
    subCols.value = uneditObCols;
    subRows.value = pendingFilings.unedited_ob;
  }
  if (extractType.value == "BL") {
    subCols.value = pendLeave;
    subRows.value = pendingFilings.pending_bl;
  }
  if (extractType.value == "PL" || extractType.value == "ML") {
    subCols.value = pendLeave;
    subRows.value = pendingFilings.pending_pml;
  }
  if (extractType.value == "EL") {
    subCols.value = pendLeave;
    subRows.value = pendingFilings.pending_el;
  }
  if (extractType.value == "SL") {
    subCols.value = pendLeave;
    subRows.value = pendingFilings.pending_sl;
  }
  if (extractType.value == "VL") {
    subCols.value = pendLeave;
    subRows.value = pendingFilings.pending_vl;
  }
  if (extractType.value == "TID") {
    subCols.value = timeIDCols;
    subRows.value = timeIData;
  }
  pending.value = true;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    info.employees = empSearch.value.filter(
      (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const filterBr = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    info.branches = brSearch.value.filter(
      (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const filterTiD = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    info.timeid = timeIdSearch.value.filter(
      (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};
const editRow = (id) => {
  editNow.value = true;
};

const onHide = () => {
  hide.value = !hide.value;
};

const getRange = () => {
  console.log(TimeIdRange.value);

  InputedRange.value = TimeIdRange.value.from + " - " + TimeIdRange.value.to;
};

onMounted(async () => {
  await fetchBranches();
  await fetchTimeIds();
  brSearch.value = info.branches;
  timeIdSearch.value = info.timeid;
});
</script>
<template>
  <LoadingComponent :isSubmitting="isLoading" />
  <PageWrapper>
    <q-dialog v-model="pending">
      <q-card style="width: 100%">
        <q-card-section
          v-if="extractType == 'OB'"
          class="q-pt-none"
          style="font-weight: bold"
        >
          <div class="row">
            Pending {{ extractType }}
            <q-table
              class="col-md-12 col-xs-12 q-ma-sm"
              :rows="subOBRows"
              :columns="obCols"
            >
            </q-table>
            Unedited {{ extractType }}
            <q-table
              class="col-md-12 col-xs-12 q-ma-sm"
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
          v-if="extractType != 'OB' && extractType != 'TID'"
          class="q-pt-none"
          style="font-weight: bold"
        >
          Pending {{ extractType }}
          <q-table :rows="subRows" :columns="subCols"> </q-table>
          <q-card-actions align="right">
            <q-btn flat label="OK" color="primary" v-close-popup />
          </q-card-actions>
        </q-card-section>

        <q-card-section v-else class="q-pt-none" style="font-weight: bold">
          Time ID Details
          <div v-if="editTime">
            <q-table :rows="subRows" :columns="subCols"> </q-table>
            <q-card-actions align="right">
              <q-btn
                flat
                label="Change"
                color="primary"
                @click="changeTimeID"
              />
            </q-card-actions>
          </div>
          <div v-else>
            Change Here
            <q-input
              outlined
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
              v-model="selectedTimeId"
              @filter="filterTiD"
              option-label="label"
              option-value="value"
              emit-value
              map-options
            >
              <!-- @update:model-value="(e) => onChangeOfBranch(e)" -->
              <template v-slot:no-option>
                <q-item>
                  <q-item-section class="text-black">
                    No results
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
            <q-btn flat label="Change" color="primary" @click="changeTimeID" />
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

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
                  <q-icon name="directions_walk" size="20px"></q-icon>FILED EL:
                  {{ employee_info.EL }}
                </p>
              </td>
            </tr>
          </table>
          <table v-if="$q.screen.gt.sm">
            <tr>
              <td>
                <p
                  class="q-ma-sm q-pa-sm"
                  style="
                    background-color: rgb(28, 124, 153);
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
                  class="q-ma-sm q-pa-sm"
                  style="
                    background-color: rgb(255, 237, 136);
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
                  class="q-ma-sm q-pa-sm"
                  style="
                    background-color: rgb(255, 186, 140);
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
                  class="q-ma-sm q-pa-sm"
                  style="
                    background-color: rgb(255, 93, 93);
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
                  class="q-ma-sm q-pa-sm"
                  style="
                    background-color: rgb(153, 255, 140);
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
                  class="col-xs-12 col-lg-2 q-ma-sm"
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
                  @filter="filterBr"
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
                  @filter="filterFn"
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
                  :state="disbExtract"
                  v-bind:class="'col-xs-12 col-lg-1 q-ma-sm'"
                  :data="pendingFilings"
                  :mainFunction="mainClick"
                  :subFunction="subClick"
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
                <tr class="q-pt-lg">
                  <td v-if="$q.screen.gt.md">
                    <span class="q-pa-sm q-ma-lg" style="font-size: 18px">{{
                      employee_info?.Wname ? employee_info?.Wname : "-"
                    }}</span>
                  </td>
                  <td v-else align="center">
                    <span class="q-pa-sm q-ma-lg" style="font-size: 18px">{{
                      employee_info?.Wname ? employee_info?.Wname : "-"
                    }}</span>
                  </td>
                </tr>
                <tr>
                  <td v-if="$q.screen.gt.md">
                    <span
                      class="q-pa-sm q-ma-lg"
                      style="
                        border-radius: 10%;
                        background-color: black;
                        color: white;
                        font-size: 20px;
                      "
                      >{{
                        employee_info?.EmpID ? employee_info?.EmpID : "-"
                      }}</span
                    >
                  </td>
                  <td v-else align="center">
                    <span
                      class="q-pa-sm q-ma-lg"
                      style="
                        border-radius: 10%;
                        background-color: black;
                        color: white;
                        font-size: 20px;
                      "
                      >{{
                        employee_info?.EmpID ? employee_info?.EmpID : "-"
                      }}</span
                    >
                  </td>
                </tr>
                <tr>
                  <td v-if="$q.screen.gt.md">
                    <span class="q-pa-sm q-ma-lg" style="font-size: 20px">{{
                      employee_info?.YearsInService
                        ? employee_info?.YearsInService
                        : "-"
                    }}</span>
                  </td>
                  <td v-else align="center">
                    <span class="q-pa-sm q-ma-lg" style="font-size: 20px">{{
                      employee_info?.YearsInService
                        ? employee_info?.YearsInService
                        : "-"
                    }}</span>
                  </td>
                </tr>
              </table>
              <table class="col-xs-12 col-sm-6 col-md-4" align="center">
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
                        <q-icon name="directions_walk" size="20px"></q-icon>
                      </p>
                      <p align="center" style="font-size: 25px">
                        {{ employee_info?.EL ? employee_info?.EL : "-" }}
                      </p>
                      <q-separator />
                      FILED EL
                    </div>
                  </td>
                </tr>
              </table>

              <table class="col-xs-12 col-sm-6 col-md-3">
                <tr>
                  <td style="font-weight: bold">
                    <p
                      class="q-pa-xs"
                      align="left"
                      style="background-color: rgb(176, 224, 227)"
                    >
                      <q-icon name="hotel" size="20px"></q-icon>
                      REST DAY
                    </p>
                    <p
                      class="q-pa-xs"
                      align="left"
                      style="background-color: rgb(253, 255, 223)"
                    >
                      <q-icon name="redeem" size="20px"></q-icon>
                      HOLIDAY
                    </p>
                    <p
                      class="q-pa-xs"
                      align="left"
                      style="background-color: rgb(255, 218, 187)"
                    >
                      <q-icon name="night_shelter" size="20px"></q-icon>
                      REST DAY + HOLIDAY
                    </p>
                    <p
                      class="q-pa-xs"
                      align="left"
                      style="background-color: rgb(235, 127, 125)"
                    >
                      <q-icon name="person_off" size="20px"></q-icon> WORK
                      SUSPENSION
                    </p>
                    <p
                      class="q-pa-xs"
                      align="left"
                      style="background-color: rgb(150, 248, 149)"
                    >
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
      dense
      :rows="rows"
      :columns="cols"
      :rows-per-page-options="[0, 0]"
      no-data-label="No Records Available."
    >
      <template v-slot:body="props">
        <q-tr :props="props">
          <q-td key="day" :props="props">{{ formatDate(props.row.day) }}</q-td>
          <q-td key="in" :props="props">
            {{ props.row.in }}
            <q-popup-edit v-model="props.row.in" v-slot="scope">
              <q-time v-model="scope.value" now-btn mask="h:mm A">
                <div class="row items-center justify-end q-gutter-sm">
                  <q-btn label="Cancel" color="primary" flat v-close-popup />
                  <q-btn
                    label="OK"
                    color="primary"
                    flat
                    @click="scope.set"
                    v-close-popup
                  />
                </div>
              </q-time>
            </q-popup-edit>
          </q-td>
          <q-td key="out" :props="props">
            {{ props.row.out }}
            <q-popup-edit v-model="props.row.out" v-slot="scope">
              <q-time v-model="scope.value" now-btn mask="h:mm A">
                <div class="row items-center justify-end q-gutter-sm">
                  <q-btn label="Cancel" color="primary" flat v-close-popup />
                  <q-btn
                    label="OK"
                    color="primary"
                    flat
                    @click="scope.set"
                    v-close-popup
                  />
                </div>
              </q-time>
            </q-popup-edit>
          </q-td>
          <q-td key="in2" :props="props">
            {{ props.row.in2 }}
            <q-popup-edit v-model="props.row.in2" v-slot="scope">
              <q-time v-model="scope.value" now-btn mask="h:mm A">
                <div class="row items-center justify-end q-gutter-sm">
                  <q-btn label="Cancel" color="primary" flat v-close-popup />
                  <q-btn
                    label="OK"
                    color="primary"
                    flat
                    @click="scope.set"
                    v-close-popup
                  />
                </div>
              </q-time>
            </q-popup-edit>
          </q-td>
          <q-td key="out2" :props="props">
            {{ props.row.out2 }}
            <q-popup-edit v-model="props.row.out2" v-slot="scope">
              <q-time v-model="scope.value" now-btn mask="h:mm A">
                <q-btn label="Cancel" color="primary" flat v-close-popup />
                <q-btn
                  label="OK"
                  color="primary"
                  flat
                  @click="scope.set"
                  v-close-popup
                />
              </q-time>
            </q-popup-edit>
          </q-td>
          <q-td key="late" :props="props">{{ props.row.late }}</q-td>
          <q-td key="ut" :props="props">{{ props.row.ut }}</q-td>
          <q-td key="awop" :props="props">{{ props.row.awop }}</q-td>
          <q-td key="sus" :props="props">{{ props.row.sus }}</q-td>
          <q-td key="ob" :props="props">{{ props.row.ob }}</q-td>
          <q-td key="ot" :props="props">{{ props.row.ot }}</q-td>
          <q-td key="code" :props="props">{{ props.row.code }}</q-td>
          <q-td key="nd" :props="props">{{ props.row.nd }}</q-td>
          <q-td key="sl" :props="props">{{ props.row.sl }}</q-td>
          <q-td key="vl" :props="props">{{ props.row.vl }}</q-td>
          <q-td key="bl" :props="props">{{ props.row.bl }}</q-td>
          <q-td key="pml" :props="props">{{ props.row.pml }}</q-td>
          <q-td key="el" :props="props">{{ props.row.el }}</q-td>
          <q-td key="wfh" :props="props">{{ props.row.wfh }}</q-td>
          <q-td key="tid" :props="props">
            {{ props.row.tid }}
            <q-popup-edit v-model="props.row.tid" v-slot="scope">
              {{ makeDateReadable(props.row.day) }}
              <q-select
                use-input
                label="Select Time ID"
                dense
                outlined
                class="col-xs-12 col-lg-2 q-ma-sm"
                :options="info.timeid"
                hide-selected
                fill-input
                v-model="scope.value"
                @filter="filterTiD"
                option-label="label"
                option-value="value"
                emit-value
                map-options
              >
                <!-- @update:model-value="(e) => onChangeOfBranch(e)" -->
                <template v-slot:no-option>
                  <q-item>
                    <q-item-section class="text-black">
                      No results
                    </q-item-section>
                  </q-item>
                </template>
              </q-select>
              <q-btn flat label="Change" color="primary" @click="scope.set" />
              <q-btn label="Cancel" color="primary" flat v-close-popup />
            </q-popup-edit>
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </PageWrapper>
</template>
