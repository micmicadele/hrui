;
<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";

import { reactive, onMounted, ref, watch } from "vue";
import ButtonSelection from "src/components/AttendanceEvaluator/ButtonSelection.vue";
import { columns, rows } from "../AttendanceEvaluator/constants/columns";
import dp from "src/assets/sampledp.jpg";

const chosenMode = ref();
const editNow = ref(false);
const extractType = ref();
const pending = ref(false);
const state = ref();
const branch = ref();
const emp = ref();
const date = ref({ from: "", to: "" });
const datepicked = ref();
//const rows = ref([]);
const hide = ref(true);

const Modes = ["Monthly", "Dailies"];
const Status = ["Active", "Inactive"];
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
  console.log("Main");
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
watch(
  [() => date.value.from, () => date.value.to],
  ([newFromVal, newToVal], [oldFromVal, oldToVal]) => {
    datepicked.value = "From: " + date.value.from + " To: " + date.value.to;
  }
);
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
  <PageWrapper>
    <div class="q-py-md" style="max-width: 100%">
      <q-expansion-item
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
            class="q-ma-xs q-px-md"
            :src="dp"
            spinner-color="white"
            style="border-radius: 300px; width: 50px; height: 50px"
          />
          <p class="q-ma-md q-px-md" style="font-size: small">
            John Paul Salvador - 1463
          </p>

          <p
            class="q-ma-md q-px-lg"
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
            class="q-ma-md q-px-lg"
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
            class="q-ma-md q-px-lg"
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
            class="q-ma-md q-px-lg"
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
            class="q-ma-md q-px-lg"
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
                class="col-xs-1 col-md-1"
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
                class="col-xs-1 col-md-1"
                :options="Status"
                label="Status"
                v-model="state"
                option-label="label"
                option-value="value"
                emit-value
              />
              <div class="col-xs-3 col-md-3" style="max-width: 35%">
                <q-input dense outlined v-model="datepicked">
                  <template v-slot:append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date v-model="date" range>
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
              </div>
              <q-select
                dense
                outlined
                class="col-xs-2 col-md-2"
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
                class="col-xs-3 col-md-3"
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
                <p style="font-weight: bold; font-size: medium">
                  SL CREDITS: 0
                </p>

                <p style="font-weight: bold; font-size: medium">
                  VL CREDITS: 0
                </p>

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
      :rows="rows"
      :columns="columns"
      row-key="name"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="editRow(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Logs
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
      <template v-slot:body-cell-month="props" v-if="editNow">
        <q-tr :props="props">
          <q-td row-key="tid" :props="props">
            {{ props.row.month }}
            <q-popup-edit v-model="props.row.month" v-slot="scope">
              <q-input
                v-model="scope.value"
                dense
                autofocus
                counter
                @keyup.enter="scope.set"
              />
            </q-popup-edit>
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </PageWrapper>
</template>
<style>
.custom-caption {
  color: red; /* Change to your desired color */
}
</style>
