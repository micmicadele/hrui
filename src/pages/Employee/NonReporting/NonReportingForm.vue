<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, toRefs, watch } from "vue";
import { extracted_employees } from "./constants/columns";
import { useNonReportingStore } from "src/stores/Employee/NonReporting/non-reporting-store";
import { SessionStorage } from "quasar";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { isObject } from "chart.js/helpers";
import { useManagersAttendanceDataStore } from "src/stores/Utility/ManagersAttendance/DataFetching/evaluation-data-fetch-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { getDaysBetween } from "src/hooks/dataManipulation";
import moment from "moment";

const props = defineProps({
  formData: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { formData, action, dialog, isSubmitting } = toRefs(props);

const ee_info = reactive({
  position: "",
  division: "",
  payfreq: "",
});

const { extractNonReporting } = useNonReportingStore();
const { getEmployeeInformation } = useManagersAttendanceDataStore();

const currUser = SessionStorage.getItem("auth-store");

const data = reactive({
  rows: [],
});

const params = reactive({
  filter: "",
  loading: false,
});

watch(
  () => isSubmitting,
  (val) => {
    params.loading = val;
  }
);

const util = reactive({
  inputDate: "",
  datePicker: "",
});

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const fetchData = async () => {
  params.loading = true;
  try {
    const response = await extractNonReporting({ UserID: currUser });

    data.rows = response;
  } catch (error) {
    data.rows = [];
  }

  params.loading = false;
  return;
};

watch(
  () => [formData.value.periodFrom, formData.value.periodTo],
  async () => {
    if (!formData.value.periodFrom || !formData.value.periodTo) return;

    if (formData.value.periodFrom == formData.value.periodTo) {
      util.inputDate = periodFrom;
      return;
    }

    util.inputDate = `${formData.value.periodFrom ?? ""} to ${
      formData.value.periodTo ?? ""
    }`;
  }
);

const updateInputValue = (e) => {
  if (isObject(e)) {
    util.inputDate = `${e?.from ?? ""} to ${e?.to ?? ""}`;
    formData.value.periodFrom = e?.from;
    formData.value.periodTo = e?.to;
  } else {
    util.inputDate = e;
    formData.value.periodFrom = e;
    formData.value.periodTo = e;
  }

  formData.value.days_absent = getDaysBetween(
    formData.value.periodFrom,
    formData.value.periodTo
  );
  return;
};

watch(
  () => formData.value.empid,
  async (newVal, oldVal) => {
    ee_info.division = "";
    ee_info.payfreq = "";
    ee_info.position = "";

    if (!newVal) {
      return;
    }

    if (newVal != oldVal && oldVal) {
      formData.value.last_log = "";
      formData.value.days_absent = "";
      formData.value.periodFrom = "";
      formData.value.periodTo = "";
      util.datePicker = "";
      util.inputDate = "";
    }

    params.loading = true;
    const ee_details = await getEmployeeInformation(formData.value.empid);

    if (ee_details) {
      const { data: apiData } = ee_details;
      ee_info.division = apiData?.Division;
      ee_info.payfreq = apiData?.PayFreq;
      ee_info.position = apiData?.Positn;
    }

    params.loading = false;
  }
);

onMounted(async () => {
  await fetchData();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Non Reporting Form</p>

      <div class="row">
        <EmployeeSelector
          :data="formData"
          :css="'col-xs-12 col-md-3'"
          :customLabel="'Employee'"
          :model="'empid'"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          type="text"
          label="Position"
          v-model="ee_info.position"
          readonly
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          type="text"
          label="Division"
          v-model="ee_info.division"
          readonly
        />

        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          type="text"
          label="Pay Frequency"
          v-model="ee_info.payfreq"
          readonly
        />
      </div>

      <div class="row">
        <q-input
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          outlined
          label="Non Reporting Period"
          v-model="util.inputDate"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="util.datePicker"
                  range
                  mask="YYYY-MM-DD"
                  @update:model-value="updateInputValue"
                >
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
          class="col-xs-12 col-md-3 q-pa-md"
          type="text"
          label="Date Last Reported"
          v-model="formData.last_log"
          readonly
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="formData.last_log" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon> </template
        ></q-input>
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          type="number"
          step="0.5"
          label="Days Gone"
          v-model="formData.days_absent"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          :options="[
            { label: 'No Contact Yet', value: 0 },
            { label: 'Contacted - No Response', value: 1 },
            { label: 'Leave in Progress (For Filing)', value: 2 },
            // { label: 'AWOL Candidate', value: 3 },
          ]"
          label="Filing Status"
          v-model="formData.type"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
      </div>
      <div class="row">
        <q-input
          outlined
          class="col-12 q-pa-md"
          type="textarea"
          label="Remarks"
          v-model="formData.remarks"
        />
      </div>

      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="params.loading"
        />
      </div>
    </CardContainer>

    <q-table
      v-if="!formData.uid"
      :dense="$q.screen.lt.md"
      :rows="data.rows"
      :columns="extracted_employees"
      :filter="params.filter"
      row-key="empid"
      :loading="params.loading"
      :rows-per-page-options="[5, 10, 15, 20, 25, 30, 50, 100]"
      no-data-label="No Extracted Data Available."
    >
      <template v-slot:top>
        <q-space />
        <q-input
          outlined
          borderless
          dense
          debounce="300"
          v-model="params.filter"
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
            flat
            dense
            color="primary"
            icon="add"
            @click="Object.assign(formData, props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>

  <LoadingComponent :isSubmitting="params.loading" />
</template>
