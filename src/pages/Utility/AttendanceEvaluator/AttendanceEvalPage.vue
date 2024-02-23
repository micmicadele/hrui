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
        <q-img
          class="q-ma-xs q-px-md q-py-xs"
          :src="dp"
          spinner-color="white"
          style="border-radius: 300px; width: 50px; height: 50px"
        />
        <p class="q-ma-md q-px-md q-py-xs" style="font-size: small">
          John Paul Salvador - 1463
        </p>

        <p
          class="q-ma-md q-px-lg q-py-xs"
          style="
            background-color: rgb(28, 124, 153);
            font-size: small;
            color: black;
            border-radius: 6px;
          "
        >
          REST DAY
        </p>
        <p
          class="q-ma-md q-px-lg q-py-xs"
          style="
            background-color: rgb(255, 237, 136);
            font-size: small;
            color: black;
            border-radius: 6px;
          "
        >
          HOLIDAY
        </p>
        <p
          class="q-ma-md q-px-lg q-py-xs"
          style="
            background-color: rgb(255, 186, 140);
            font-size: small;
            color: black;
            border-radius: 6px;
          "
        >
          REST DAY + HOLIDAY
        </p>
        <p
          class="q-ma-md q-px-lg q-py-xs"
          style="
            background-color: rgb(255, 93, 93);
            font-size: small;
            color: black;
            border-radius: 6px;
          "
        >
          WORK SUSPENSION
        </p>
        <p
          class="q-ma-md q-px-lg q-py-xs"
          style="
            background-color: rgb(153, 255, 140);
            font-size: small;
            color: black;
            border-radius: 6px;
          "
        >
          OFFICIAL BUSINESS LUNCH
        </p>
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
          <div class="row q-py-lg">
            <q-img
              class="col-xs-3 col-md-3"
              :src="dp"
              spinner-color="white"
              style="height: 10%; max-width: 10%; border-radius: 300px"
            />
            <div class="col-xs-2 col-md-2">
              <p style="font-weight: bold; font-size: medium">
                John Paul Salvador
              </p>

              <p
                style="
                  font-weight: bold;
                  font-size: 13px;
                  background-color: black;
                  width: 14%;
                  border-radius: 4px;
                  color: white;
                "
              >
                1463
              </p>

              <p style="font-weight: bold; font-size: medium">
                6 Months of Service
              </p>
            </div>
            <!-- Seperator -->
            <div class="col-xs-3 col-md-3">
              <p style="font-weight: bold; font-size: medium">SL CREDITS: 0</p>

              <p style="font-weight: bold; font-size: medium">VL CREDITS: 0</p>

              <p style="font-weight: bold; font-size: medium">FILED EL: 0</p>
            </div>
            <div class="col-xs-3 col-md-3">
              <p
                class="col-xs-2 col-xs-2 q-my-xs q-pa-xs"
                style="
                  background-color: rgb(28, 124, 153);
                  font-size: medium;
                  text-align: center;
                  border-radius: 6px;
                "
              >
                REST DAY
              </p>
              <p
                class="col-xs-2 col-xs-2 q-my-xs q-pa-xs"
                style="
                  background-color: rgb(255, 237, 136);
                  font-size: medium;
                  text-align: center;
                  border-radius: 6px;
                "
              >
                HOLIDAY
              </p>
              <p
                class="col-xs-2 col-xs-2 q-my-xs q-pa-xs"
                style="
                  background-color: rgb(255, 186, 140);
                  font-size: medium;
                  text-align: center;
                  border-radius: 6px;
                "
              >
                REST DAY + HOLIDAY
              </p>
              <p
                class="col-xs-2 col-xs-2 q-my-xs q-pa-xs"
                style="
                  background-color: rgb(255, 93, 93);
                  font-size: medium;
                  text-align: center;
                  border-radius: 6px;
                "
              >
                WORK SUSPENSION
              </p>
              <p
                class="col-xs-2 col-xs-2 q-my-xs"
                style="
                  background-color: rgb(153, 255, 140);
                  font-size: medium;
                  text-align: center;
                  border-radius: 6px;
                "
              >
                OFFICIAL BUSINESS LUNCH
              </p>
            </div>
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
        <q-td key="day" :props="props">
          {{ formatDate(props.row.day) }}
          <q-popup-edit v-model="props.row.day" v-slot="scope">
            <q-date v-model="scope.value">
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
            </q-date>
          </q-popup-edit>
        </q-td>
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
        <q-td key="tid" :props="props">{{ props.row.tid }}</q-td>
      </q-tr>
    </template>
  </q-table>
</template>
