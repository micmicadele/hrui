<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useAttendanceStore } from "../../../stores/Utility/ExtractionOfAttendance/dtr-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import DialogWrapper from "src/components/CustomDialogs/DialogWrapper.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";

const $q = useQuasar();
const link = redirect();
const attendanceStore = useAttendanceStore();
const year = ref(new Date().getFullYear());
const { openBlobUrl } = usePrintBlob();
const { notifyError } = useAsyncAction();
const emp_id = SessionStorage.getItem("auth-store");

const util = reactive({
  loading: false,
  tab: "",
  selectedRow: null,
  selectedCutoff: null,
  filter: "",
  Employee: "",
  data: { cutoff: { main: [], dump: [] }, otcutoff: { main: [], dump: [] } },
});

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    util.data.otcutoff.main = util.data.otcutoff.dump.filter(
      (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const printDTR = async () => {
  util.loading = true;

  // OPEN EXTRACTED
  const formData = {
    pay_month: util.selectedRow.month_order,
    pay_year: util.selectedRow.year,
    division: util.selectedRow.division,
    pay_freq: util.selectedRow.pay_freq,
  };

  try {
    const response = await attendanceStore.printAttendanceSummary(formData);
    openBlobUrl(response, `${formData.pay_freq}_attendance_report`);
  } catch (error) {
    notifyError(error);
  }

  util.loading = false;
  return;
};

watch(
  () => util.tab,
  (newVal, oldVal) => {
    util.data.cutoff.main = util.data.cutoff.dump;
    if (newVal != "") {
      util.data.cutoff.main = util.data.cutoff.main.filter(
        (row) => row.pay_freq == newVal
      );
    }
  }
);

const getDetails = async (year) => {
  util.loading = true;

  const response = await attendanceStore.getCutoffs(year);

  util.data.cutoff.main = util.data.cutoff.dump = response;

  util.loading = false;
  return;
};

const getCutoffs = async () => {
  util.loading = true;

  const response = await attendanceStore.getOvertimeCutoffs();

  util.data.otcutoff.main = util.data.otcutoff.dump = response;

  util.loading = false;
  return;
};

// for year filter
watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      util.tab = "";
      await getDetails(year.value);

      util.loading = false;
    }
  }
);

function confirm(row_data) {
  $q.dialog({
    dark: false,
    title: "Confirm",
    message: `Would you like to print this summary?`,
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      util.selectedRow = row_data;

      printDTR();
    })
    .onCancel(() => {
      //no action
    })
    .onDismiss(() => {
      //no action
    });
}

const extractOTSumm = async () => {
  util.loading = true;

  // OPEN EXTRACTED
  const formData = {
    pmonth: util.selectedCutoff.pmonth,
    pyear: util.selectedCutoff.pyear,
  };

  try {
    const response = await attendanceStore.generateOvertimeSummary(formData);

    const { data } = response;

    exportDataToCSV(
      data,
      `${formData.pmonth}_${formData.pyear}-MinutesSummary`
    );
  } catch (error) {
    notifyError(error);
  }

  util.selectedCutoff = null;
  util.loading = false;
  return;
};

const extractSummaryOfAttendance = async () => {
  util.loading = true;

  // OPEN EXTRACTED
  const formData = {
    employee_id: util.Employee,
    UserID: emp_id,
  };

  try {
    const response = await attendanceStore.extractSummaryOfAttendance(formData);

    openBlobUrl(
      response,
      `tmane_report_${formData.pay_month}_${formData.pay_year}`
    );
  } catch (error) {
    notifyError(error);
  }

  util.selectedCutoff = null;
  util.loading = false;
  return;
};

const dialog = reactive({
  show: false,
  action: extractOTSumm,
  icon: "table_view",
  title: "Generate OT Summary Report",
  label: "Generate",
});

const summaryDialog = reactive({
  show: false,
  action: extractSummaryOfAttendance,
  icon: "description",
  title: "Generate Attendance Summary Report",
  label: "Generate",
});

onMounted(async () => {
  await getDetails(year.value);
  await getCutoffs();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="util.data.cutoff.main"
      :columns="columns"
      row-key="id"
      :filter="util.filter"
      :loading="util.loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top
        ><q-btn-dropdown color="primary" label="Actions">
          <q-list>
            <q-item clickable v-close-popup>
              <q-item-section>
                <q-btn
                  dense
                  class="q-pr-md"
                  icon="archive"
                  label="Extract"
                  color="primary"
                  @click="link.extract_page()"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Extract DTR
                  </q-tooltip>
                </q-btn>
              </q-item-section>
            </q-item>
            <q-item clickable v-close-popup>
              <q-item-section>
                <q-btn
                  dense
                  class="q-pr-md"
                  icon="table_view"
                  label="Generate Reports"
                  color="primary"
                  @click="
                    () => {
                      dialog.show = true;
                    }
                  "
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Generate OT Summary/Manpower Report
                  </q-tooltip>
                </q-btn></q-item-section
              ></q-item
            >

            <q-item clickable v-close-popup>
              <q-item-section>
                <q-btn
                  dense
                  class="q-pr-md"
                  icon="description"
                  label="Generate Attendance"
                  color="primary"
                  @click="
                    () => {
                      summaryDialog.show = true;
                    }
                  "
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Generate Summary of Attendance
                  </q-tooltip>
                </q-btn></q-item-section
              ></q-item
            >
          </q-list>
        </q-btn-dropdown>
        <q-space />
        <q-tabs
          v-model="util.tab"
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
        <q-select
          outlined
          dense
          class="col-xs-12 col-md-2 q-pr-md"
          :options="[
            { label: +year - 2, value: +year - 2 },
            { label: +year - 1, value: +year - 1 },
            { label: +year, value: +year },
            { label: +year + 1, value: +year + 1 },
            { label: +year + 2, value: +year + 2 },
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
          class="col-xs-12 col-md-2 q-pl-md"
          outlined
          dense
          debounce="300"
          v-model="util.filter"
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
            @click="confirm(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Summary
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!--Dialog Component-->
    <DialogWrapper :dialog="dialog">
      <div class="row">
        <q-select
          @filter="filterFn"
          use-input
          fill-input
          hide-selected
          outlined
          class="col-12 q-pa-md"
          :options="util.data.otcutoff.main"
          v-model="util.selectedCutoff"
          label="Select Pay Period"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
      </div>
    </DialogWrapper>

    <!--Dialog Component-->
    <DialogWrapper :dialog="summaryDialog">
      <div class="row">
        <EmployeeSelectorAll
          :data="util"
          :css="'col-12'"
          :customLabel="'Employee'"
        />
      </div>
    </DialogWrapper>
  </PageWrapper>
  <LoadingComponent :isSubmitting="loading" />
</template>
