<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns, expandedColumn, usedLeaveCol } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useLeaveLedgerStore } from "../../../stores/Reports/LeaveLedger/leave-ledger-store";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import DialogWrapper from "src/components/DialogWrapper.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import ExcelUploadDialog from "src/components/CustomDialogs/ExcelUploadDialog.vue";
import LeaveLedgerFilter from "src/components/CustomDialogs/LeaveLedgerFilter.vue";
import { useAsyncAction } from "src/composables/useAsyncAction";
import CardContainer from "src/components/CardContainer.vue";

const $q = useQuasar();
const loading = ref(false);
const link = redirect();
const is_hr = SessionStorage.getItem("is_hr");
const emp_id = SessionStorage.getItem("auth-store");
const useLedgerStore = useLeaveLedgerStore();
const { notifyError, notifySuccess } = useAsyncAction();

const util = reactive({
  data: { row: [], dump: [] },
  loading: false,
  filter: "",
  tab: "",
  year: new Date().getFullYear(),
});

watch(
  () => util.tab,
  (newVal, oldVal) => {
    util.data.row = util.data.dump;
    if (newVal != "") {
      util.data.row = util.data.row.filter((row) => row.PayFreq == newVal);
    }
  }
);

const getDetails = async () => {
  util.loading = true;
  let response = [];

  if (+is_hr == 0) {
    response = await useLedgerStore.getEmployeeLeave(
      emp_id,
      filterDialog.data.year
    );
  } else if (+is_hr == 1) {
    const formData = {
      year: filterDialog.data.year,
      division: filterDialog.data.division,
    };
    response = await useLedgerStore.getAllLeave(formData);
  }

  util.data.dump = util.data.row = response;
  util.loading = false;
  return;
};

const filterDialog = reactive({
  show: false,
  action: getDetails,
  data: { division: "", year: new Date().getFullYear() },
  icon: "filter_alt",
  title: "Filter Data",
  label: "Filter",
});

const generateExcel = async () => {
  if (util.data.row.length > 0) {
    let row_val = util.data.row;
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
  util.loading = true;

  const formData = new FormData();

  formData.append("file", dialog.data.file);
  formData.append("UserID", emp_id);
  formData.append("action", "save");
  formData.append("year", dialog.data.year);

  if (dialog.data.file == null) {
    notifyError(null, "Please upload a file!");
    util.loading = false;
    return;
  }

  try {
    await useLedgerStore.uploadExcelFile(formData, dialog.data.callType);

    notifySuccess("Excel file uploaded successfully");

    dialog.data.file = null;
    dialog.data.callType = "preview";
    dialog.show = false;
  } catch (error) {
    notifyError(error, "An error occurred");
  }

  util.loading = false;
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
  callType: "preview",
  type: "leave credits",
  action: uploadExcel,
  data: { file: null, year: filterDialog.data.year },
  icon: "upload_file",
  title: "Upload Leave Credits",
  label: "Upload",
});

const leaveEditingDialog = reactive({
  show: false,
  main: {
    name: "",
    empid: "",
  },
  data: { old: {}, new: {} },
  title: "Running Leave Balances",
  icon: "info",
});

const requestLeaveEdit = async () => {
  const formData = {
    UserID: emp_id,
  };

  try {
    util.loading = true;

    notifySuccess("Excel file uploaded successfully");
  } catch (error) {
    notifyError(error, "An error occurred");
  }

  util.loading = false;
  return;
};

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <q-table
        flat
        :dense="$q.screen.lt.md"
        :rows="util.data.row"
        :columns="columns"
        row-key="EmpID"
        :filter="util.filter"
        :loading="util.loading"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records Available."
      >
        <template v-slot:top>
          <q-btn-dropdown v-if="is_hr == 1" color="primary" label="Actions">
            <q-list>
              <q-item clickable v-close-popup>
                <q-item-section>
                  <q-btn
                    dense
                    icon="cached"
                    label="Extract Data"
                    color="primary"
                    @click="link.extract_page()"
                  />
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup>
                <q-item-section>
                  <q-btn
                    icon="download"
                    class="bg-primary text-white"
                    flat
                    align="center"
                    @click="generateExcel"
                  >
                    Generate Excel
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
                    icon="upload"
                    class="bg-primary text-white"
                    flat
                    align="center"
                    @click="
                      () => {
                        dialog.show = true;
                      }
                    "
                  >
                    Upload Excel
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
          <q-tabs
            v-if="is_hr == 1"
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
          <q-btn
            dense
            color="primary"
            label="Filter"
            flat
            class="q-pa-md"
            icon="filter_alt"
            @click="filterDialog.show = true"
          />

          <q-input
            v-if="is_hr == 1"
            class="q-pl-md"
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
              icon="edit"
              align="center"
              @click="console.log(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "Edit Leave" }}
              </q-tooltip>
            </q-btn>
            <q-btn
              dense
              round
              flat
              icon="visibility"
              align="center"
              @click="console.log(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "View Details" }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </CardContainer>
    <DialogWrapper :dialog="leaveEditingDialog" />
    <LoadingComponent :isSubmitting="loading" />
    <LeaveLedgerFilter :dialog="filterDialog" />
    <ExcelUploadDialog :dialog="dialog" />
  </PageWrapper>
</template>
