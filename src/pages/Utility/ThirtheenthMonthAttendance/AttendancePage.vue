<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { body_col, columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useYearlyAttendanceStore } from "../../../stores/Utility/ExtractionOfYearlyAttendance/yearly-dtr-store";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import YearlyAttendance from "src/components/CustomDialogs/YearlyAttendance.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const link = redirect();
const attendanceStore = useYearlyAttendanceStore();
const tab = ref("");
const dump_val = ref([]);

const initialVal = {
  year: new Date().getFullYear(),
  pay_freq: "",
};

const data = reactive(initialVal);

const generateData = reactive({
  reportType: "Excel",
  printing: false,
});

const generateExcel = async () => {
  loading.value = true;

  if (data.year == "") {
    $q.notify({
      type: "negative",
      message: `Please select Crediting Year`,
    });
    loading.value = false;
    return;
  }

  if (data.pay_freq == "") {
    $q.notify({
      type: "negative",
      message: `Please select Pay Frequency`,
    });
    loading.value = false;
    return;
  }

  try {
    const response = await attendanceStore.generateExcel(data);
    generateData.printing = !generateData.printModal;

    if (response.branch.length > 0) {
      exportDataToCSV(
        response.branch,
        `${data.pay_freq}-EXCEL-BRANCH-Year-${data.year}`
      );
    }
    if (response.ho.length > 0) {
      exportDataToCSV(
        response.ho,
        `${data.pay_freq}-EXCEL-HO-Year-${data.year}`
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }

  data.pay_freq = "";

  loading.value = false;
};
const excel_dialog = reactive({
  show: false,
  action: generateExcel,
  data: data,
  icon: "download",
  title: "Generate Excel?",
  label: "Confirm",
});

const confirmExcel = () => {
  excel_dialog.show = true;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.pay_freq == newVal);
    }
  }
);

const getDetails = async () => {
  const response = await attendanceStore.getDetails(new Date().getFullYear());
  return response;
};

onMounted(async () => {
  rows.value = await getDetails();
  dump_val.value = await rows.value;

  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="name"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          class="q-pr-md"
          dense
          flat
          icon="running_with_errors"
          label="Extract"
          color="primary"
          @click="link.extract_page()"
        />
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Monthly"
            label="Monthly"
          />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Semi-Monthly"
            label="Semi-Monthly"
          />
        </q-tabs>
        <q-space />
        <q-btn
          class="bg-primary text-white"
          flat
          align="center"
          @click="confirmExcel"
          >Generate Excel
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Generate Excel
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-input
          class="q-pl-md"
          borderless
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
      <template v-slot:header="props">
        <q-tr :props="props">
          <q-th auto-width />
          <q-th v-for="col in props.cols" :key="col.name" :props="props">
            {{ col.label }}
          </q-th>
        </q-tr>
      </template>
      <template v-slot:body-cell-action="props">
        <q-tr :props="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="visibility"
              align="center"
              @click="link.edit_data(props.row.EmpID)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                View Breakdown
              </q-tooltip>
            </q-btn>
          </q-td>
        </q-tr>
      </template>
      <template v-slot:body="props">
        <q-tr :props="props">
          <q-td auto-width>
            <q-btn
              size="sm"
              color="accent"
              round
              dense
              @click="props.expand = !props.expand"
              :icon="props.expand ? 'remove' : 'add'"
            />
          </q-td>
          <q-td v-for="col in props.cols" :key="col.name" :props="props">
            {{ col.value }}
          </q-td>
        </q-tr>
        <q-tr v-show="props.expand" :props="props">
          <q-td colspan="100%">
            <div class="text-left">
              <q-table
                :dense="$q.screen.lt.md"
                :rows="props.row.breakdown"
                :columns="body_col"
                row-key="EmpID"
                :rows-per-page-options="[0]"
                no-data-label="No Records Available."
              >
              </q-table>
            </div>
          </q-td>
        </q-tr>
      </template>
    </q-table>
    <YearlyAttendance :dialog="excel_dialog" />
  </PageWrapper>
</template>
