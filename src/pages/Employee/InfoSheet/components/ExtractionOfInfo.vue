<script setup>
import { SessionStorage, useQuasar } from "quasar";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import { useInfoSheetStore } from "src/stores/Employee/InfoSheet/infosheet-store";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { toRefs, ref, reactive } from "vue";

const props = defineProps({
  dialog: Object,
});

const userID = SessionStorage.getItem("auth-store");
const loadingBtn = ref(false);
const $q = useQuasar();
const utilityStore = useUtilityStore();
const infosheetStore = useInfoSheetStore();

const { dialog: propsData } = toRefs(props);

const options = reactive({
  branches: { main: [], dump: [] },
  payingcompanies: { main: [], dump: [] },
  columns: { main: [], dump: [] },
});

const fetchUtils = async () => {
  const branches = await utilityStore.getAllBranches("all");

  options["branches"].main = options["branches"].dump = branches.map((br) => ({
    value: br.brloc,
    label: br.brloc,
  }));
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options[type].main = options[type].dump.filter(
      (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const selectForm = reactive({
  columnSelect: null,
  sortingSelect: null,
});

const formData = reactive({
  columns: [],
  sorting: [],
  branch: null,
  company: null,
  payfreq: null,
  birthmonth: null,
  level: null,
  gender: null,
  dateFrom: null,
  dateTo: null,
  includeAge: false,
  includeSalary: false,
  includeYears: false,
  activeOnly: true,
  UserID: userID,
  type: "print",
});

const extractDetails = async () => {
  loadingBtn.value = true;

  try {
    const response = await infosheetStore.extractInfosheet(formData);

    if (formData.type == "print") {
    }

    if (formData.type == "excel") {
      exportDataToCSV(response);
    }
    //
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loadingBtn.value = false;
  return;
};
</script>

<template>
  <q-dialog
    v-model="propsData.show"
    persistent
    transition-show="scale"
    transition-hide="scale"
  >
    <q-card class="extract-card">
      <!-- HEADER -->
      <q-card-section
        class="row items-center justify-between bg-primary text-white"
      >
        <div class="text-h6 text-weight-medium">
          Extract Information of Employees
        </div>

        <!-- <q-btn icon="close" flat dense round v-close-popup /> -->
      </q-card-section>

      <!-- BODY -->
      <q-card-section class="q-pa-lg scroll">
        <div class="row q-col-gutter-lg">
          <!-- Column -->
          <div class="col-12 col-md-6">
            <q-input outlined dense label="Data to Extract">
              <template #append>
                <q-btn
                  label="Add"
                  color="dark"
                  icon="add"
                  unelevated
                  flat
                  dense
                />
              </template>
            </q-input>
          </div>

          <!-- Sort -->
          <div class="col-12 col-md-6">
            <q-select
              outlined
              dense
              clearable
              v-model="selectForm.sortingSelect"
              label="Sort Data By"
              emit-value
              option-value="value"
              option-label="label"
              :options="[
                { label: 'Last Name', value: 'tEmployee.Lname' },
                { label: 'First Name', value: 'tEmployee.Fname' },
                { label: 'Gender', value: 'tEmployee.Sex' },
                { label: 'Department', value: 'tEmployee.Department' },
                { label: 'Position', value: 'tEmployee.Positn' },
                { label: 'Branch', value: 'tEmployee.Division' },
                { label: 'Paying Company', value: 'tEmployee.PayCo' },
                { label: 'Employment Type', value: 'tEmployee.eStatus' },
                { label: 'Date Hired', value: 'tEmployee.dHired' },
                { label: 'Date of Birth', value: 'tEmployee.DOB' },
              ]"
            >
              <template #append>
                <q-btn
                  label="Add"
                  color="dark"
                  icon="add"
                  unelevated
                  flat
                  dense
                />
              </template>
            </q-select>
          </div>

          <!-- Filters -->
          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              outlined
              dense
              clearable
              v-model="formData.branch"
              emit-value
              option-value="value"
              option-label="label"
              label="Branch"
              :options="[]"
            />
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              outlined
              dense
              v-model="formData.company"
              clearable
              emit-value
              option-value="value"
              option-label="label"
              label="Paying Company"
              :options="[]"
            />
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              outlined
              dense
              clearable
              v-model="formData.payfreq"
              label="Pay Frequency"
              emit-value
              option-value="value"
              option-label="label"
              :options="[
                { label: 'Monthlies', value: 'Monthly' },
                { label: 'Semi-Monthlies', value: 'Semi-Monthly' },
              ]"
            />
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              outlined
              dense
              clearable
              v-model="formData.birthmonth"
              label="Birth Month"
              emit-value
              option-value="value"
              option-label="label"
              :options="[
                { label: 'January', value: '01' },
                { label: 'February', value: '02' },
                { label: 'March', value: '03' },
                { label: 'April', value: '04' },
                { label: 'May', value: '05' },
                { label: 'June', value: '06' },
                { label: 'July', value: '07' },
                { label: 'August', value: '08' },
                { label: 'September', value: '09' },
                { label: 'October', value: '10' },
                { label: 'November', value: '11' },
                { label: 'December', value: '12' },
              ]"
            />
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              outlined
              dense
              readonly
              v-model="formData.dateFrom"
              label="Date Hired From"
            >
              <template #append>
                <q-icon name="event" />
              </template>
              <q-popup-proxy cover>
                <q-date v-model="formData.dateTo" mask="YYYY-MM-DD" />
              </q-popup-proxy>
            </q-input>
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              outlined
              dense
              v-model="formData.dateTo"
              readonly
              label="Date Hired To"
            >
              <template #append>
                <q-icon name="event" />
              </template>
              <q-popup-proxy cover>
                <q-date v-model="formData.dateTo" mask="YYYY-MM-DD" />
              </q-popup-proxy>
            </q-input>
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              outlined
              dense
              clearable
              v-model="formData.level"
              fill-input
              emit-value
              map-options
              multiple
              label="Level ID"
              option-value="value"
              option-label="label"
              :options="[
                { label: 'Executive', value: 1 },
                { label: 'Manager', value: 2 },
                { label: 'Supervisor', value: 3 },
                { label: 'Rank & File', value: 4 },
              ]"
            />
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              outlined
              dense
              clearable
              v-model="formData.gender"
              label="Gender"
              emit-value
              option-value="value"
              option-label="label"
              :options="[
                { label: 'Male', value: 'Male' },
                { label: 'Female', value: 'Female' },
              ]"
            />
          </div>
        </div>

        <!-- Options -->
        <div class="q-mt-xl">
          <div class="text-subtitle1 text-weight-medium q-mb-md">
            Additional Options
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-3">
              <q-toggle v-model="formData.includeAge" label="Include Age" />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-toggle
                v-model="formData.includeSalary"
                label="Include Salary"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-toggle
                v-model="formData.includeYears"
                label="Include Years in Service"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-toggle
                v-model="formData.activeOnly"
                label="Active Employees Only"
                color="positive"
              />
            </div>
          </div>

          <!-- type -->
          <div class="text-subtitle1 text-weight-medium q-my-md">
            Type of Document
          </div>
          <div class="row q-col-gutter-md">
            <div class="col-auto">
              <q-option-group
                v-model="formData.type"
                :options="[
                  { label: 'Print', value: 'print' },
                  { label: 'Excel', value: 'excel' },
                ]"
                type="radio"
                inline
              />
            </div>
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <!-- ACTIONS -->
      <q-card-actions align="right" class="q-pa-md bg-white">
        <q-btn
          flat
          class="q-mr-md"
          icon="close"
          label="Close"
          v-close-popup
          :loading="loadingBtn"
        />
        <q-btn
          color="primary"
          label="Extract Data"
          icon="archive"
          unelevated
          :loading="loadingBtn"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.extract-card {
  width: 95vw;
  max-width: 1100px;
  border-radius: 16px;
}

@media (min-width: 1024px) {
  .extract-card {
    width: 1000px;
  }
}
</style>
