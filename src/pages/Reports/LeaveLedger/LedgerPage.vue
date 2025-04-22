<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns, expandedColumn, usedLeaveCol } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useLeaveLedgerStore } from "../../../stores/Reports/LeaveLedger/leave-ledger-store";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import LoadingComponent from "src/components/LoadingComponent.vue";
import ExcelUploadDialog from "src/components/CustomDialogs/ExcelUploadDialog.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(false);
const filter = ref("");
const link = redirect();
const is_hr = SessionStorage.getItem("is_hr");
const emp_id = SessionStorage.getItem("auth-store");
const useLedgerStore = useLeaveLedgerStore();
const tab = ref("");
const year = ref(new Date().getFullYear());

const dump_val = ref([]);

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.PayFreq == newVal);
    }
  }
);

const getDetails = async () => {
  loading.value = true;
  let response = [];

  if (+is_hr == 0) {
    response = await useLedgerStore.getEmployeeLeave(emp_id, year.value);
  } else if (+is_hr == 1) {
    response = await useLedgerStore.getAllLeave(year.value);
  }

  rows.value = response;
  dump_val.value = response;
  loading.value = false;
  return;
};

// for year filter
// watch(
//   () => year.value,
//   async (newVal, oldVal) => {
//     if (newVal != "") {
//       rows.value = [];
//       tab.value = "";
//       await getDetails();
//     }
//   }
// );

const generateExcel = async () => {
  if (rows.value.length > 0) {
    let row_val = rows.value;
    let data_for_csv = row_val.map((element) => {
      let concatenatedAdj = "";
      if (element.adj && element.adj.length > 0) {
        concatenatedAdj = element.adj
          .map((adj, index) => {
            return `${adj.total} - ${adj.adjid == 6 ? "VL" : "SL"} ${
              adj.descript
            } - (${adj.date})${index < element.adj.length - 1 ? " |" : ""}`;
          })
          .join(" ");
      }

      // Return a new object with modified `adj` or preserve other properties as is
      return {
        ...element,
        adj: concatenatedAdj,
      };
    });

    // Export the updated rows to CSV
    exportDataToCSV(data_for_csv, "LEAVE-CREDITS-OF-EMPLOYEES");

    $q.notify({
      type: "positive",
      message: `Downloading excel file please wait...`,
    });
    return;
  } else {
    $q.notify({
      type: "negative",
      message: `No Leave data for the selected year!`,
    });
    return;
  }
};

const uploadExcel = async () => {
  loading.value = true;

  const formData = new FormData();

  formData.append("file", dialog.data.file);
  formData.append("UserID", emp_id);
  formData.append("year", dialog.data.year);

  if (dialog.data.file == null) {
    $q.notify({
      type: "negative",
      message: `Please upload a file!`,
    });
    loading.value = false;
    return;
  }

  try {
    const response = await useLedgerStore.uploadExcelFile(formData);

    $q.notify({
      type: "positive",
      message: `${
        response?.data?.message || "Excel file uploaded successfully"
      }`,
    });

    dialog.data.file = null;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "An error occurred"}`,
    });
  }

  loading.value = false;
  return;
};

const dialog = reactive({
  show: false,
  header: [
    "Employee ID : 'empid'",
    "Earned Sick Leave : 'earned_sl'",
    "Earned Vacation Leave : 'earned_vl'",
    "Used Sick Leave : 'used_sl'",
    "Used Vacation Leave : 'used_vl'",
    "Remaining Sick Leave : 'remaining_sl'",
    "Remaining Vacation Leave : 'remaining_vl'",
  ],
  type: "leave credits",
  action: uploadExcel,
  data: { file: null, year: year.value },
  icon: "upload_file",
  title: "Upload Leave Credits",
  label: "Upload",
});

onMounted(async () => {
  // await getDetails();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="EmpID"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          v-if="is_hr == 1"
          dense
          flat
          icon="cached"
          label="Extract Data"
          color="primary"
          @click="link.extract_page()"
        />
        <q-space />
        <q-tabs
          v-if="is_hr == 1"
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
        <q-btn-dropdown v-if="is_hr == 1" color="primary" label="Actions">
          <q-list>
            <q-item clickable v-close-popup>
              <q-item-section>
                <q-btn
                  class="bg-primary text-white"
                  flat
                  align="center"
                  @click="generateExcel"
                  >Generate Excel
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Generate Excel
                  </q-tooltip>
                </q-btn>
              </q-item-section> </q-item
            ><q-item clickable v-close-popup>
              <q-item-section>
                <q-btn
                  class="bg-primary text-white"
                  flat
                  align="center"
                  @click="
                    () => {
                      dialog.show = true;
                    }
                  "
                  >Upload Excel
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Upload Excel
                  </q-tooltip>
                </q-btn>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>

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
        <q-input
          v-if="is_hr == 1"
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

      <template v-slot:body="props">
        <q-tr :props="props">
          <q-td auto-width>
            <q-btn
              size="sm"
              color="primary"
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
                title="Adjusted Leave"
                :dense="$q.screen.lt.md"
                :rows="props.row.adj ? props.row.adj : []"
                :columns="expandedColumn"
                row-key="adjnumber"
                :hide-pagination="true"
                :rows-per-page-options="[0]"
                no-data-label="No Records Available."
              >
              </q-table>
              <q-table
                class="q-mt-sm"
                title="Used Leave"
                :dense="$q.screen.lt.md"
                :rows="props.row.used_leave ? props.row.used_leave : []"
                :columns="usedLeaveCol"
                row-key="month_order"
                :hide-pagination="true"
                :rows-per-page-options="[0]"
                no-data-label="No Records Available."
              >
              </q-table>
            </div>
          </q-td>
        </q-tr>
      </template>
    </q-table>
    <LoadingComponent :isSubmitting="loading" />
    <ExcelUploadDialog :dialog="dialog" />
  </PageWrapper>
</template>
