<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";
import { skeletal_form_employees } from "./constants/columns";
import { truncateData } from "src/hooks/dataManipulation";
import { onMounted, ref, toRefs, reactive, computed, watch } from "vue";
import { useSkeletalScheduleStore } from "src/stores/Tasks/SkeletalSchedule/skeletal-schedule-store";
import { SessionStorage } from "quasar";
import { useHolidayProfilingStore } from "src/stores/Libraries/Holiday/holiday-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const skeletalStore = useSkeletalScheduleStore();
const holidayStore = useHolidayProfilingStore();
const empid = SessionStorage.getItem("auth-store");
const filter = ref("");

const formDetails = reactive({
  division: "",
  employee_list: [],
  signatories_list: [],
  holiday: [],
});

const isLoading = ref(true);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getDetails = async () => {
  const response = await skeletalStore.getFormDetails(empid, data.value.BrCode);

  if (response?.data) {
    const { branch_details, form_no, employees, holidays, signatories } =
      response?.data;

    data.value.headuid = form_no;
    data.value.BrCode = branch_details.BrCode;
    formDetails.division = branch_details.BrLoc;
    data.value.Noemp = employees.length;
    formDetails.holiday = holidays;
    formDetails.employee_list = employees;
    formDetails.signatories_list = signatories;
  }

  isLoading.value = false;
};

const handleHolidayOnChange = async (e) => {
  const response = await holidayStore.getHoliday(e);

  const { data: hol_data } = response;
  data.value.Holiday = hol_data.CalDesc;
  data.value.Holdate = moment(hol_data.CalDate).format("YYYY-MM-DD");
  data.value.Holtype = hol_data.HolType;
  return response;
};

const percentageOfDuty = computed(() => {
  const total = () => {
    let x = data.value.selectedEmployees.length;
    let noemp = data.value.Noemp;

    let duty = x / noemp;
    data.value.Percentduty = Math.round(duty * 100);
    return data.value.Percentduty;
  };
  return total();
});

watch(
  () => data.value.selectedEmployees,
  (newVal, oldVal) => {
    data.value.Noduty = data.value.selectedEmployees.length;
  }
);

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Request Details</p>
      <!-- 1st Row -->
      <div class="row">
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
          label="Form #"
          v-model="data.headuid"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
          label="Branch"
          v-model="formDetails.division"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
          label="Branch Code"
          v-model="data.BrCode"
        />
      </div>
      <!-- 2nd Row -->
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          :options="formDetails.holiday"
          label="Select Holiday"
          v-model="data.HCalID"
          option-label="CalDesc"
          option-value="HCalID"
          emit-value
          map-options
          @update:model-value="handleHolidayOnChange"
        />

        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          outlined
          label="Holiday Date"
          v-model="data.Holdate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.Holdate" mask="YYYY-MM-DD">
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
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
          label="Holiday Type"
          v-model="data.Holtype"
        />
      </div>
      <!-- 3rd Row -->
      <div class="row">
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          label="No Of Employees"
          v-model="data.Noemp"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          label="No of Duty"
          v-model="data.Noduty"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          label="% of On-Duty"
          v-model="percentageOfDuty"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          label="Special Event"
          v-model="data.Special"
        />
      </div>
      <!-- 4th Row -->
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          label="No Of Interment"
          v-model="data.Nointerment"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          label="No Of Interment (Next Day)"
          v-model="data.Nointermentnxt"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          label="No Of Cremation"
          v-model="data.Nocremate"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          label="No of Chapel Rental"
          v-model="data.Norent"
        />
      </div>

      <!-- Employees Table -->
      <div class="row q-pa-md">
        <q-table
          class="col-12"
          selection="multiple"
          v-model:selected="data.selectedEmployees"
          :dense="$q.screen.lt.md"
          :rows="formDetails.employee_list"
          :columns="skeletal_form_employees"
          row-key="EmpID"
          :filter="filter"
          :rows-per-page-options="[0]"
          no-data-label="No Records Available."
        >
          <template v-slot:top>
            <q-space />

            <q-input
              outlined
              dense
              debounce="300"
              v-model="filter"
              placeholder="Search"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input>
          </template>
          <template v-slot:body-cell-timeid="props">
            <q-td :props="props">
              {{
                props.row.descript
                  ? truncateData(props.row.descript, 24)
                  : "No Time ID"
              }}
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ props.row.descript }}
              </q-tooltip>
            </q-td>
          </template>

          <template v-slot:body-cell-position="props">
            <q-td :props="props">
              {{
                props.row.Positn
                  ? truncateData(props.row.Positn, 24)
                  : "No Position"
              }}
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ props.row.Positn }}
              </q-tooltip>
            </q-td>
          </template>
        </q-table>
      </div>
      <!-- Signatories -->
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          :options="formDetails.signatories_list"
          label="Noted By"
          v-model="data.Notedid"
          option-label="Wname"
          option-value="EmpID"
          emit-value
          map-options
        />
      </div>
      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>
    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>

  <LoadingComponent :isSubmitting="isLoading" />
</template>
