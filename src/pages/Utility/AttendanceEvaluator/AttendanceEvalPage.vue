;
<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";

import { reactive, onMounted, ref, watch } from "vue";
import ButtonSelection from "src/components/AttendanceEvaluator/ButtonSelection.vue";
import {
  columns,
  rowsData,
  months,
} from "../AttendanceEvaluator/constants/columns";
import dp from "src/assets/sampledp.jpg";
import { formatDate } from "src/hooks/convertDateToDay";
const chosenMode = ref();
const editNow = ref(false);
const extractType = ref();
const pending = ref(false);
const state = ref();
const branch = ref();
const emp = ref();
const cols = ref([]);

const rows = ref([]);
const hide = ref(true);
rows.value = rowsData;
cols.value = columns;
const Modes = ["Monthly", "Dailies"];
const Status = ["Active", "Inactive"];
const selectedMonth = ref();
const Office = [
  "Head Office",
  "Baesa",
  "Lipa",
  "Concepcion",
  "Cabuyao",
  "Batangas",
];
const Employee = [
  "Denmark Louie Louie Louie",
  "Kerbz",
  "Christian Na maginoo pero...",
  "Jeypi",
];

const mainClick = () => {
  //console.log(selectedMonth.value.short);
  cols.value[0].label = selectedMonth.value.short;
  // const newLabel = "NOV ";
  // const columnIndex = columns.filter((column) => column.name === "day");
  // console.log(columns[0].label);
  // if (columnIndex) {
  //   // Update the label of the specific column

  // }
};

const subClick = (type) => {
  pending.value = true;
  extractType.value = type;
  console.log(extractType.value);
};

const editRow = (id) => {
  console.log(id);
  editNow.value = true;
};
const onHide = () => {
  if (hide.value == true) {
    hide.value = false;
    console.log("hidden");
    return;
  }
  if (hide.value == false) {
    hide.value = true;
    console.log("showing");
    return;
  }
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
                :src="dp"
                spinner-color="white"
                style="border-radius: 300px; width: 50px; height: 50px"
              />
            </td>
            <td>
              <p style="font-size: small">John Paul Salvador - 1463</p>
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
                <q-icon name="sick" size="20px"></q-icon> SL CREDITS: 2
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
                <q-icon name="cottage" size="20px"></q-icon> VL CREDITS: 2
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
            <q-select
              dense
              outlined
              class="col-xs-1 col-md-1 q-mx-sm"
              :options="Modes"
              label="Mode"
              v-model="chosenMode"
              option-label="label"
              option-value="value"
              emit-value
            />
            <q-select
              dense
              outlined
              class="col-xs-1 col-md-1 q-mx-sm"
              :options="Status"
              label="Status"
              v-model="state"
              option-label="label"
              option-value="value"
              emit-value
            />
            <q-select
              dense
              outlined
              class="col-xs-2 col-md-2 q-mx-sm"
              :options="months"
              label="Select Month"
              v-model="selectedMonth"
              option-label="label"
              option-value="value"
            />
            <q-select
              dense
              outlined
              class="col-xs-2 col-md-2 q-mx-sm"
              :options="Office"
              label="Select Branch"
              v-model="branch"
              option-label="label"
              option-value="value"
              emit-value
            />

            <q-select
              dense
              outlined
              class="col-xs-3 col-md-3 q-mx-sm"
              :options="Employee"
              label="Select Employee"
              v-model="emp"
              option-label="label"
              option-value="value"
              emit-value
            />
            <ButtonSelection
              :mainFunction="mainClick"
              :subFunction="subClick"
            />
          </div>
          <div>
            <table align="left" style="margin-top: 1%">
              <tr>
                <td rowspan="4">
                  <q-img
                    class="q-ma-xs q-px-md q-py-xs"
                    :src="dp"
                    spinner-color="white"
                    style="border-radius: 300px; width: 150px; height: 150px"
                  />
                </td>
              </tr>
              <tr>
                <td style="font-weight: bold; font-size: 120%">
                  John Paul D. Salvador
                </td>
              </tr>
              <tr>
                <td colspan="2">
                  <span
                    class="q-pa-sm"
                    style="
                      border-radius: 10%;
                      background-color: black;
                      color: white;
                      font-size: 100%;
                    "
                    >1463</span
                  >
                </td>
              </tr>
              <tr>
                <td style="font-weight: bold; font-size: 120%">
                  6 Months of Service
                </td>
              </tr>
            </table>
            <table
              align="left"
              style="height: 100%; margin-left: 15%; margin-top: 2%"
            >
              <tr>
                <td style="font-weight: bold" align="center">
                  <div
                    class="q-mx-sm q-pa-sm"
                    style="
                      border-radius: 10%;
                      background-color: rgb(13, 181, 223);
                      color: white;
                      font-size: 120%;
                      width: 100%;
                    "
                  >
                    <p><q-icon name="sick" size="20px"></q-icon></p>
                    <u> SL CREDITS </u>
                    <p align="center">2</p>
                  </div>
                </td>
                <td style="font-weight: bold" align="center">
                  <div
                    class="q-mx-sm q-pa-sm"
                    style="
                      border-radius: 10%;
                      background-color: rgb(84, 146, 251);
                      color: white;
                      font-size: 120%;
                      width: 100%;
                    "
                  >
                    <p><q-icon name="cottage" size="20px"></q-icon></p>
                    <u> VL CREDITS </u>
                    <p align="center">2</p>
                  </div>
                </td>
                <td style="font-weight: bold" align="center">
                  <div
                    class="q-mx-sm q-pa-sm"
                    style="
                      border-radius: 10%;
                      background-color: rgb(13, 181, 223);
                      color: white;
                      width: 125%;
                      font-size: 120%;
                    "
                  >
                    <p><q-icon name="directions_walk" size="20px"></q-icon></p>
                    <u>FILED EL</u>
                    <p align="center">2</p>
                  </div>
                </td>
              </tr>
            </table>

            <table align="left" style="margin-left: 18%; margin-top: 2%">
              <tr>
                <td style="font-weight: bold">
                  <p
                    class="q-pa-xs"
                    align="left"
                    style="
                      background-color: rgb(176, 224, 227);
                      border-radius: 5%;
                    "
                  >
                    <q-icon name="hotel" size="20px"></q-icon>
                    REST DAY
                  </p>
                  <p
                    class="q-pa-xs"
                    align="left"
                    style="
                      background-color: rgb(253, 255, 223);
                      border-radius: 5%;
                    "
                  >
                    <q-icon name="redeem" size="20px"></q-icon>
                    HOLIDAY
                  </p>
                  <p
                    class="q-pa-xs"
                    align="left"
                    style="
                      background-color: rgb(255, 218, 187);
                      border-radius: 5%;
                    "
                  >
                    <q-icon name="night_shelter" size="20px"></q-icon>
                    REST DAY + HOLIDAY
                  </p>
                  <p
                    class="q-pa-xs"
                    align="left"
                    style="
                      background-color: rgb(235, 127, 125);
                      border-radius: 5%;
                    "
                  >
                    <q-icon name="person_off" size="20px"></q-icon> WORK
                    SUSPENSION
                  </p>
                  <p
                    class="q-pa-xs"
                    align="left"
                    style="
                      background-color: rgb(150, 248, 149);
                      border-radius: 5%;
                    "
                  >
                    <q-icon name="restaurant" size="20px"></q-icon> OFFICIAL
                    BUSINESS LUNCH
                  </p>
                </td>
                <!-- <td>
                  <p
                    align="center"
                    style="
                      background-color: rgb(150, 248, 149);
                      border-radius: 5%;
                    "
                  >
                    OFFICIAL BUSINESS LUNCH
                  </p>
                  <p
                    align="center"
                    style="
                      background-color: rgb(150, 248, 149);
                      border-radius: 5%;
                    "
                  >
                    OFFICIAL BUSINESS LUNCH
                  </p>
                  <p
                    align="center"
                    style="
                      background-color: rgb(150, 248, 149);
                      border-radius: 5%;
                    "
                  >
                    OFFICIAL BUSINESS LUNCH
                  </p>
                  <p
                    align="center"
                    style="
                      background-color: rgb(150, 248, 149);
                      border-radius: 5%;
                    "
                  >
                    OFFICIAL BUSINESS LUNCH
                  </p>
                  <p
                    align="center"
                    style="
                      background-color: rgb(150, 248, 149);
                      border-radius: 5%;
                    "
                  >
                    OFFICIAL BUSINESS LUNCH
                  </p>
                </td> -->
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
