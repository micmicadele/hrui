<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useAttendanceStore } from "../../../stores/Utility/ExtractionOfAttendance/dtr-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const link = redirect();
const attendanceStore = useAttendanceStore();
const selectedRow = ref();
const tab = ref("");
const dump_val = ref([]);
const year = ref(new Date().getFullYear());

const printDTR = async () => {
  // OPEN EXTRACTED
  if (selectedRow.value.pay_freq == "Monthly") {
    // MONTHLIES
    window.open(
      `http://172.28.1.2/payroll/hrmd_summary_of_attendance_printingv2.php?pay_month=${
        selectedRow.value.month_order - 1
      }&pay_year=${selectedRow.value.year}&division=${
        selectedRow.value.division
      }`,
      "w1",
      "status=1,toolbar=1,menubar=1"
    );
  } else {
    // SEMI
    window.open(
      `http://172.28.1.2/payroll/hrmd_summary_of_attendance_printingv2semi.php?pay_month=${
        selectedRow.value.month_order - 1
      }&pay_year=${selectedRow.value.year}&division=${
        selectedRow.value.division
      }`,
      "w2",
      "status=1,toolbar=1,menubar=1"
    );
  }
};

const dialog = reactive({
  show: false,
  action: printDTR,
  icon: "print",
  title: "Print the Attendance for this Branch?",
  label: "Print",
});

const showDialog = (data) => {
  dialog.show = true;
  selectedRow.value = data;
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

const getDetails = async (year) => {
  const response = await attendanceStore.getCutoffs(year);
  return response;
};

// for year filter
watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      tab.value = "";
      rows.value = await getDetails(year.value);
      dump_val.value = await rows.value;
      loading.value = false;
    }
  }
);

onMounted(async () => {
  rows.value = await getDetails(year.value);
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
      row-key="id"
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
          color="indigo-14"
          @click="link.extract_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Extract DTR
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'indigo-14' }" name="" label="All" />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Monthly"
            label="Monthly"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Semi-Monthly"
            label="Semi-Monthly"
          />
        </q-tabs>
        <q-space />
        <q-select
          borderless
          dense
          class="col-2 q-pr-xl"
          :options="[
            { label: +year - 1, value: +year - 1 },
            { label: +year, value: +year },
            { label: +year + 1, value: +year + 1 },
          ]"
          label="Filter by Year"
          v-model="year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        >
          <template v-slot:append>
            <q-icon name="filter_alt" />
          </template>
        </q-select>
        <!-- Search -->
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

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
            @click="showDialog(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print DTR
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>
