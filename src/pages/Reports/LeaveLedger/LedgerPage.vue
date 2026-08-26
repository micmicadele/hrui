<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { computed, onMounted, reactive } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useLeaveLedgerStore } from "../../../stores/Reports/LeaveLedger/leave-ledger-store";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import DialogWrapper from "src/components/CustomDialogs/DialogWrapper.vue";
import ExcelUploadDialog from "src/components/CustomDialogs/ExcelUploadDialog.vue";
import LeaveLedgerFilter from "src/components/CustomDialogs/LeaveLedgerFilter.vue";
import { useAsyncAction } from "src/composables/useAsyncAction";
import CardContainer from "src/components/CardContainer.vue";
import { formatAdjustments, toLeaveNumber } from "src/hooks/dataManipulation";
import LoadingComponent from "src/components/LoadingComponent.vue";

const to2dp = (val) => Math.round((Number(val) || 0) * 100) / 100;

const $q = useQuasar();
const link = redirect();
const is_hr = SessionStorage.getItem("is_hr");
const emp_id = SessionStorage.getItem("auth-store");
const useLedgerStore = useLeaveLedgerStore();
const { notifyError, notifySuccess } = useAsyncAction();
const currentYear = new Date().getFullYear();

const util = reactive({
  data: { dump: [] },
  loading: false,
  filter: "",
  tab: "",
});

const tableRows = computed(() => {
  if (util.tab === "") {
    return util.data.dump;
  }

  return util.data.dump.filter((row) => row.PayFreq == util.tab);
});

const getDetails = async () => {
  util.loading = true;

  try {
    if (+is_hr == 0) {
      util.data.dump = await useLedgerStore.getEmployeeLeave(
        emp_id,
        filterDialog.data.year
      );
      return;
    }

    if (+is_hr == 1) {
      util.data.dump = await useLedgerStore.getAllLeave({
        year: filterDialog.data.year,
        division: filterDialog.data.division,
      });
    }
  } finally {
    util.loading = false;
  }
};

const filterDialog = reactive({
  show: false,
  action: getDetails,
  data: { division: "", year: currentYear },
  icon: "filter_alt",
  title: "Filter Data",
  label: "Filter",
});

const generateExcel = async () => {
  if (tableRows.value.length === 0) {
    $q.notify({
      type: "negative",
      message: `No Leave data for the selected year!`,
    });

    return;
  }

  const dataForCsv = tableRows.value.map((element) => ({
    ...element,
    adj: formatAdjustments(element.adj),
  }));

  exportDataToCSV(dataForCsv, "LEAVE-CREDITS-OF-EMPLOYEES");

  $q.notify({
    type: "positive",
    message: `Downloading excel file please wait...`,
  });
};

const resetUploadDialog = () => {
  dialog.data.file = null;
  dialog.callType = "preview";
  dialog.show = false;
};

const openUploadDialog = () => {
  dialog.data.year = filterDialog.data.year;
  dialog.show = true;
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
    await useLedgerStore.uploadExcelFile(formData, dialog.callType);

    notifySuccess("Excel file uploaded successfully");
    resetUploadDialog();
  } catch (error) {
    notifyError(error, "An error occurred");
  } finally {
    util.loading = false;
  }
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
  data: { file: null, year: currentYear },
  icon: "upload_file",
  title: "Upload Leave Credits",
  label: "Upload",
});

const resetLeaveEditDialog = () => {
  leaveEditingDialog.main.empid = "";
  leaveEditingDialog.main.name = "";
  leaveEditingDialog.data.vlearned = 0;
  leaveEditingDialog.data.slearned = 0;
  leaveEditingDialog.data.slused = 0;
  leaveEditingDialog.data.vlused = 0;
  leaveEditingDialog.data.comments = "";
};

function saveEditRequest() {
  return submitLeaveEditRequest();
}

const leaveEditingDialog = reactive({
  show: false,
  main: {
    name: "",
    empid: "",
  },
  data: {
    vlearned: 0,
    slearned: 0,
    slused: 0,
    vlused: 0,
    comments: "",
  },
  action: saveEditRequest,
  title: "Running Leave Balances",
  icon: "info",
  label: "Edit",
});

const leaveBalances = computed(() => ({
  vlbalance: to2dp(
    toLeaveNumber(leaveEditingDialog.data.vlearned) -
      toLeaveNumber(leaveEditingDialog.data.vlused)
  ),
  slbalance: to2dp(
    toLeaveNumber(leaveEditingDialog.data.slearned) -
      toLeaveNumber(leaveEditingDialog.data.slused)
  ),
}));

const buildLeaveEditPayload = () => ({
  empid: leaveEditingDialog.main.empid,
  slbalance: leaveBalances.value.slbalance,
  vlbalance: leaveBalances.value.vlbalance,
  vlearned: toLeaveNumber(leaveEditingDialog.data.vlearned),
  slearned: toLeaveNumber(leaveEditingDialog.data.slearned),
  slused: toLeaveNumber(leaveEditingDialog.data.slused),
  vlused: toLeaveNumber(leaveEditingDialog.data.vlused),
  comments: leaveEditingDialog.data.comments?.trim() ?? "",
  requested_by: emp_id,
  UserID: emp_id,
});

const openLeaveEditDialog = (props) => {
  leaveEditingDialog.show = true;
  leaveEditingDialog.main.empid = props.EmpID;
  leaveEditingDialog.main.name = props.wname;

  leaveEditingDialog.data.slused = to2dp(props.Used_SL);
  leaveEditingDialog.data.vlused = to2dp(props.Used_VL);
  leaveEditingDialog.data.slearned = to2dp(props.Earned_SL);
  leaveEditingDialog.data.vlearned = to2dp(props.Earned_VL);

  leaveEditingDialog.data.comments = props.remarks ?? "";
};

const submitLeaveEditRequest = async () => {
  util.loading = true;
  const formData = buildLeaveEditPayload();

  try {
    await useLedgerStore.saveEditRequest(formData);

    notifySuccess("Leave credit modification has been sent for approval!");
    leaveEditingDialog.show = false;
    resetLeaveEditDialog();
    await getDetails();
  } catch (error) {
    notifyError(error, "An error occurred");
  } finally {
    util.loading = false;
  }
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
        :rows="tableRows"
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
                    @click="openUploadDialog"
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
              v-if="is_hr == 1"
              dense
              round
              flat
              icon="edit"
              align="center"
              @click="openLeaveEditDialog(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "Edit Leave" }}
              </q-tooltip>
            </q-btn>
            <q-btn
              dense
              round
              disable
              flat
              icon="visibility"
              align="center"
              @click="console.log(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "View Details" }}
              </q-tooltip>
            </q-btn>
            <q-btn
              v-if="is_hr == 1 && props.row.Sex == 'Female'"
              dense
              round
              flat
              icon="share"
              align="center"
              @click="link.leave_sharing()"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "Parental Leave Sharing" }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </CardContainer>
    <DialogWrapper :dialog="leaveEditingDialog">
      <div class="row">
        <q-input
          outlined
          class="col-12 q-pa-md"
          type="text"
          label="Name"
          v-model="leaveEditingDialog.main.name"
          readonly
        />
      </div>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          type="number"
          label="Earned VL"
          v-model="leaveEditingDialog.data.vlearned"
          step="0.5"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          type="number"
          label="Used VL"
          v-model="leaveEditingDialog.data.vlused"
          step="0.5"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          type="number"
          label="Remaining VL"
          :model-value="leaveBalances.vlbalance"
          step="0.5"
          readonly
        />
      </div>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          type="number"
          label="Earned SL"
          v-model="leaveEditingDialog.data.slearned"
          step="0.5"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          type="number"
          label="Used SL"
          v-model="leaveEditingDialog.data.slused"
          step="0.5"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          type="number"
          label="Remaining SL"
          :model-value="leaveBalances.slbalance"
          step="0.5"
          readonly
        />
      </div>
      <div class="row">
        <q-input
          outlined
          class="col-12 q-pa-md"
          type="textarea"
          label="Remarks"
          v-model="leaveEditingDialog.data.comments"
        />
      </div>
    </DialogWrapper>
    <LeaveLedgerFilter :dialog="filterDialog" />
    <ExcelUploadDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="util.loading" />
  </PageWrapper>
</template>
