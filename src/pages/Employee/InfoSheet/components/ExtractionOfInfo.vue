<script setup>
import { SessionStorage, useQuasar } from "quasar";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import { useInfoSheetStore } from "src/stores/Employee/InfoSheet/infosheet-store";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { toRefs, ref, reactive, onMounted, watch } from "vue";
import { data_columns, sort_columns } from "./constants/constants";
import moment from "moment";
import { usePrintBlob } from "src/composables/usePrintBlob";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useAsyncAction } from "src/composables/useAsyncAction";

const props = defineProps({
  dialog: Object,
});

const userID = SessionStorage.getItem("auth-store");
const loadingBtn = ref(false);
const $q = useQuasar();
const utilityStore = useUtilityStore();
const infosheetStore = useInfoSheetStore();
const { openBlobUrl } = usePrintBlob();
const { notifyError } = useAsyncAction();

const { dialog: propsData } = toRefs(props);

const tblData = reactive({
  extractRows: [],
  sortRows: [],
});

const options = reactive({
  branches: { main: [], dump: [] },
  payingcompanies: { main: [], dump: [] },
  columns: { main: [], dump: [] },
  sort: {
    main: [
      { label: "Last Name", value: "tEmployee.Lname" },
      { label: "First Name", value: "tEmployee.Fname" },
      { label: "Gender", value: "tEmployee.Sex" },
      { label: "Department", value: "tEmployee.Department" },
      { label: "Position", value: "tEmployee.Positn" },
      { label: "Branch", value: "tEmployee.Division" },
      { label: "Paying Company", value: "tEmployee.PayCo" },
      { label: "Employment Type", value: "tEmployee.eStatus" },
      { label: "Date Hired", value: "tEmployee.dHired" },
      { label: "Date of Birth", value: "tEmployee.DOB" },
      { label: "Level ID", value: "tEmployee.LevelID" },
    ],
    dump: [
      { label: "Last Name", value: "tEmployee.Lname" },
      { label: "First Name", value: "tEmployee.Fname" },
      { label: "Gender", value: "tEmployee.Sex" },
      { label: "Department", value: "tEmployee.Department" },
      { label: "Position", value: "tEmployee.Positn" },
      { label: "Branch", value: "tEmployee.Division" },
      { label: "Paying Company", value: "tEmployee.PayCo" },
      { label: "Employment Type", value: "tEmployee.eStatus" },
      { label: "Date Hired", value: "tEmployee.dHired" },
      { label: "Date of Birth", value: "tEmployee.DOB" },
      { label: "Level ID", value: "tEmployee.LevelID" },
    ],
  },
});

const fetchUtils = async () => {
  const branches = await utilityStore.getAllBranches("all");

  options["branches"].main = options["branches"].dump = branches.map((br) => ({
    value: br.brloc,
    label: br.brloc,
  }));

  const payco = await utilityStore.getPayingCompany();

  options["payingcompanies"].main = options["payingcompanies"].dump = payco.map(
    (pco) => ({
      value: pco.PayCo,
      label: pco.PayCo,
    })
  );

  const columns = await infosheetStore.getExtractColumns();

  options["columns"].main = options["columns"].dump = columns.map((col) => ({
    value: col.coldesc,
    label: col.colname,
  }));

  return;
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
  separateReason: null,
  activeOnly: true,
  UserID: userID,
  type: "print",
});

const extractDetails = async () => {
  loadingBtn.value = true;

  formData.columns = tblData.extractRows.map((item) => item.value);
  formData.sorting = tblData.sortRows.map((item) => item.value);

  try {
    const response = await infosheetStore.extractInfosheet(formData);

    if (formData.type == "print") {
      openBlobUrl(response, `EMPLOYEE_INFORMATION`);
    }

    if (formData.type == "excel") {
      exportDataToCSV(response, "extracted-infosheet");
    }
    //
  } catch (error) {
    notifyError(error, "Something went wrong, double check and try again.");
  }

  loadingBtn.value = false;
  return;
};

const manipulateRow = (dt, type, action) => {
  if (action == "add") {
    let dtToAdd = options[type].dump.find((dmp) => dt == dmp.value);

    if (dtToAdd) {
      if (type == "columns") {
        const alreadyExists = tblData.extractRows.some(
          (row) => row.value === dtToAdd.value
        );

        if (!alreadyExists) {
          tblData.extractRows.push({
            value: dtToAdd.value,
            label: dtToAdd.label,
          });
        }

        selectForm.columnSelect = null;
        return;
      }

      if (type == "sort") {
        const alreadyExists = tblData.sortRows.some(
          (row) => row.value === dtToAdd.value
        );

        if (!alreadyExists) {
          tblData.sortRows.push({
            value: dtToAdd.value,
            label: dtToAdd.label,
          });
        }

        selectForm.sortingSelect = null;
        return;
      }
    }
  }

  if (action === "remove") {
    if (type === "columns") {
      tblData.extractRows = tblData.extractRows.filter(
        (filt) => dt !== filt.value
      );
    }

    if (type == "sort") {
      tblData.sortRows = tblData.sortRows.filter((filt) => dt !== filt.value);
    }
  }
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

onMounted(async () => {
  await fetchUtils();
});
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
            <q-select
              outlined
              dense
              clearable
              fill-input
              use-input
              hide-selected
              @filter="
                (val, update, abort) => filterFn(val, update, abort, 'columns')
              "
              v-model="selectForm.columnSelect"
              label="Data to extract"
              emit-value
              map-options
              option-value="value"
              option-label="label"
              :options="options.columns.main"
            >
              <template #append>
                <q-btn
                  label="Add"
                  color="dark"
                  icon="add"
                  unelevated
                  flat
                  dense
                  @click="
                    manipulateRow(selectForm.columnSelect, 'columns', 'add')
                  "
                />
              </template>
            </q-select>
          </div>

          <!-- Sort -->
          <div class="col-12 col-md-6">
            <q-select
              outlined
              dense
              clearable
              fill-input
              use-input
              hide-selected
              @filter="
                (val, update, abort) => filterFn(val, update, abort, 'sort')
              "
              v-model="selectForm.sortingSelect"
              label="Sort Data By"
              emit-value
              map-options
              option-value="value"
              option-label="label"
              :options="options.sort.main"
            >
              <template #append>
                <q-btn
                  label="Add"
                  color="dark"
                  icon="add"
                  unelevated
                  flat
                  dense
                  @click="
                    manipulateRow(selectForm.sortingSelect, 'sort', 'add')
                  "
                />
              </template>
            </q-select>
          </div>
        </div>

        <div class="row q-col-gutter-lg q-pt-sm">
          <div class="col-12 col-md-6">
            <q-table
              :dense="$q.screen.lt.md"
              :rows="tblData.extractRows"
              :columns="data_columns"
              row-key="id"
              :rows-per-page-options="[10, 20]"
              no-data-label="No selected column."
            >
              <template v-slot:body-cell-action="props">
                <q-td>
                  <q-btn
                    dense
                    round
                    flat
                    color="red"
                    icon="remove"
                    align="center"
                    @click="manipulateRow(props.row.value, 'columns', 'remove')"
                  >
                    <q-tooltip
                      content-class="bg-grey-9 text-white"
                      :offset="[5, 5]"
                    >
                      Remove Row
                    </q-tooltip>
                  </q-btn></q-td
                ></template
              >
            </q-table>
          </div>
          <div class="col-12 col-md-6">
            <q-table
              :dense="$q.screen.lt.md"
              :rows="tblData.sortRows"
              :columns="sort_columns"
              row-key="id"
              :rows-per-page-options="[10, 20]"
              no-data-label="No selected column."
            >
              <template v-slot:body-cell-action="props">
                <q-td>
                  <q-btn
                    dense
                    round
                    flat
                    color="red"
                    icon="remove"
                    align="center"
                    @click="manipulateRow(props.row.value, 'sort', 'remove')"
                  >
                    <q-tooltip
                      content-class="bg-grey-9 text-white"
                      :offset="[5, 5]"
                    >
                      Remove Row
                    </q-tooltip>
                  </q-btn></q-td
                ></template
              >
            </q-table>
          </div>
        </div>

        <div class="row q-col-gutter-lg q-mt-sm">
          <!-- Filters -->
          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              outlined
              dense
              clearable
              fill-input
              use-input
              hide-selected
              @filter="
                (val, update, abort) => filterFn(val, update, abort, 'branches')
              "
              v-model="formData.branch"
              label="Branch"
              emit-value
              map-options
              option-value="value"
              option-label="label"
              :options="options.branches.main"
            />
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              outlined
              dense
              clearable
              fill-input
              use-input
              hide-selected
              @filter="
                (val, update, abort) =>
                  filterFn(val, update, abort, 'payingcompanies')
              "
              v-model="formData.company"
              label="Paying Company"
              emit-value
              map-options
              option-value="value"
              option-label="label"
              :options="options.payingcompanies.main"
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
                <q-date v-model="formData.dateFrom" mask="YYYY-MM-DD" />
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
                { label: 'Consultant', value: 4.1 },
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
          @click="extractDetails()"
          :loading="loadingBtn"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <LoadingComponent :isSubmitting="loadingBtn" />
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
