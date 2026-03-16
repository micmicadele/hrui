<script setup>
import moment from "moment";
import { SessionStorage, useQuasar } from "quasar";
import { useDisciplinaryActionStore } from "src/stores/Employee/DisciplinaryAction/disciplinary-action-store";
import { reactive, toRefs, watch } from "vue";
import { daExtraction_columns } from "../constants/columns";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const { extractDA } = useDisciplinaryActionStore();
const $q = useQuasar();
const utils = reactive({
  loading: false,
  filter: "",
});
const emp_id = SessionStorage.getItem("auth-store");
const now = moment();
const data = reactive({
  rows: [],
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
  for (let key in dialog.value.data) {
    if (dialog.value.data[key] == "" && key != "pay_freq") {
      console.log(key);
      return false;
    }
  }

  return true;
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

    if (responseData?.length > 0) {
      const result = responseData.map((details, index) => ({
        ...details,
      }));

      data.rows = result;
    }

    console.log(data.rows);
    // $q.notify({
    //   type: "positive",
    //   message: message,
    // });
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

    if (newFrom !== oldFrom && from.isAfter(to)) {
      formData.dateTo = from.format("YYYY-MM-DD");
      return;
    }

    if (newTo !== oldTo && to.isBefore(from)) {
      formData.dateFrom = to.format("YYYY-MM-DD");
      return;
    }

    formData.dateFrom = from.format("YYYY-MM-DD");
    formData.dateTo = to.format("YYYY-MM-DD");
  }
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
      <q-card-section class="row items-center">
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
              {
                label: 'SUSPENSION',
                value: {
                  type: 'SUS',
                  type_meaning: 'SUS',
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
                <q-item clickable>
                  <q-item-section avatar>
                    <q-avatar icon="archive" color="green" text-color="white" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>Download as Excel</q-item-label>
                  </q-item-section>
                </q-item>
                <q-item clickable>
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
                @click="() => console.log(props.row)"
              />
            </q-td>
          </template>
        </q-table>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn
          label="Close"
          color="red"
          :disable="utils.loading"
          v-close-popup
          @click="closeDialog"
        />
        <q-btn
          label="Extract"
          color="primary"
          :loading="utils.loading"
          @click="confirmAction"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
