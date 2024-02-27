;
<script setup>
import { onMounted, ref } from "vue";
import ButtonSelection from "src/components/AttendanceEvaluator/ButtonSelection.vue";
import {
  columns,
  rowsData,
  months,
} from "../AttendanceEvaluator/constants/columns";
import placeholder from "src/assets/placeholder.png";

import { formatDate } from "src/hooks/convertDateToDay";
import { fetchData, fetchAllPendings } from "./functions/fetching";
import { SessionStorage } from "quasar";

const { info, handleOnchangeBranch } = fetchData();
const {
  info: pendingFilings,
  employee_info,
  fetchPendings,
  fetchEmployeeDetails,
} = fetchAllPendings();

const editNow = ref(false);
const extractType = ref();
const pending = ref(false);
const employeePayFreq = ref("Monthly");
const employeeStatus = ref("Active");
const selectedBranch = ref();
const selectedMonth = ref();
const selectedYear = ref(new Date().getFullYear());

const userLoggedIn = SessionStorage.getItem("auth-store");
const selectedEmployee = ref();

const currentEmployee = ref(null);

const onChangeParams = async () => {
  currentEmployee.value = null;
  selectedEmployee.value = null;
  selectedBranch.value = null;
  info.employees = [];
  info.employee_state = true;
};

const onChangeOfBranch = async (e) => {
  currentEmployee.value = null;
  selectedEmployee.value = null;
  handleOnchangeBranch(employeeStatus.value, e, employeePayFreq.value);
};

const onChangeOfEmployee = async (e) => {
  fetchPendings(e.value, selectedMonth.value.value, selectedYear.value);
  fetchEmployeeDetails(e.value);
};

const cols = ref([]);
const rows = ref([]);

const hide = ref(true);

rows.value = rowsData;
cols.value = columns;

const mainClick = () => {
  cols.value[0].label = selectedMonth.value.short;
};

const subClick = (type) => {
  pending.value = true;
  extractType.value = type;
};

const editRow = (id) => {
  editNow.value = true;
};

const onHide = () => {
  hide.value = !hide.value;
};
</script>
<template>
  <q-dialog v-model="pending">
    <q-card style="width: 100%">
      <q-card-section class="q-pt-none" style="font-weight: bold">
        Pending/Unapproved {{ extractType }}
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="OK" color="primary" v-close-popup />
      </q-card-actions>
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
    >
      <template v-slot:header v-if="hide">
        <table>
          <tr>
            <td>
              <q-img
                class="q-ma-sm"
                :src="placeholder"
                spinner-color="white"
                style="border-radius: 300px; width: 50px; height: 50px"
              />
            </td>
            <td>
              <p style="font-size: small">
                {{ employee_info?.Wname + " - " + employee_info?.EmpID }}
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
                <q-icon name="directions_walk" size="20px"></q-icon>FILED EL: 2
              </p>
            </td>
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
                <q-icon name="person_off" size="20px"></q-icon> WORK SUSPENSION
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
                class="col-xs-12 col-lg-2 q-ma-sm"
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
                class="col-xs-12 col-lg-2 q-ma-sm"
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
                option-label="label"
                option-value="value"
              />
              <q-select
                dense
                outlined
                class="col-xs-12 col-lg-2 q-ma-sm"
                :options="info.branches"
                label="Select Branch"
                @update:model-value="(e) => onChangeOfBranch(e)"
                v-model="selectedBranch"
                option-label="label"
                option-value="value"
                emit-value
              />

              <q-select
                dense
                outlined
                class="col-xs-12 col-lg-2 q-ma-sm"
                :options="info.employees"
                label="Select Employee"
                v-model="selectedEmployee"
                :readonly="info.employee_state"
                option-label="label"
                @update:model-value="(e) => onChangeOfEmployee(e)"
                option-value="value"
              />
              <ButtonSelection
                v-bind:class="'col-xs-12 col-lg-1 q-ma-sm'"
                :data="pendingFilings"
                :mainFunction="mainClick"
                :subFunction="subClick"
              />
            </div>
          </div>

          <div class="row justify-center">
            <table class="col-xs-12 col-sm-6 col-md-2 q-px-md" align="center">
              <tr class="align-center">
                <td>
                  <q-img
                    class="q-pa-xs"
                    :src="placeholder"
                    spinner-color="white"
                    style="border-radius: 150px; width: 250px; height: 250px"
                  />
                </td>
              </tr>
            </table>
            <table class="col-xs-12 col-sm-6 col-md-2 q-px-md" align="left">
              <tr class="q-pt-lg">
                <td rowspan="3">
                  <span class="q-pa-sm q-ma-lg" style="font-size: 20px">{{
                    employee_info?.Wname ? employee_info?.Wname : "-"
                  }}</span>
                  <q-space />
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
                  <q-space />
                  <span class="q-pa-sm q-ma-lg" style="font-size: 20px">{{
                    employee_info?.YearsInService
                      ? employee_info?.YearsInService
                      : "-"
                  }}</span>
                </td>
              </tr>
            </table>
            <table class="col-xs-12 col-sm-6 col-md-4 q-px-md" align="left">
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
                      {{ employee_info.SL }}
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
                      {{ employee_info.VL }}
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
                    <p align="center" style="font-size: 25px">...</p>
                    <q-separator />
                    FILED EL
                  </div>
                </td>
              </tr>
            </table>

            <table class="col-xs-12 col-sm-6 col-md-4 q-px-md" align="left">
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
          <q-popup-edit
            v-model="props.row.tid"
            buttons
            persistent
            v-slot="scope"
          >
            <q-input
              type="number"
              v-model="scope.value"
              dense
              autofocus
              hint="Use buttons to close"
            />
          </q-popup-edit>
        </q-td>
      </q-tr>
    </template>
  </q-table>
</template>
