<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useContractualsStore } from "src/stores/Libraries/Contractuals/contractuals-store.js";
import { ref, onMounted, watch, reactive } from "vue";
import { columns } from "./constants/column";
import { redirect } from "./constants/route-names";
import ChipStatus from "./components/ChipStatus.vue";
import ChipStat from "./components/ChipStat.vue";
import { SessionStorage, useQuasar } from "quasar";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ContractualSelector from "src/components/Selectors/ContractualSelector.vue";
import OvertimeDialog from "./components/OvertimeDialog.vue";
import moment from "moment";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import { usePrintBlob } from "src/composables/usePrintBlob";
import LoadingComponent from "src/components/LoadingComponent.vue";

const emp_id = SessionStorage.getItem("auth-store");
const link = redirect();
const now = moment();
const rows = ref([]);
const dump_val = ref([]);
const tab = ref("");
const statusTab = ref("1");
const filter = ref("");
const loading = ref(true);
const extractDialog = ref(false);
const contractualsStore = useContractualsStore();
const $q = useQuasar();
const row_id = ref(null);
const { openBlobUrl } = usePrintBlob();

const formData = reactive({
  Employee: "",
  dateFrom: now.clone().startOf("month").format("YYYY-MM-DD"),
  dateTo: now.clone().endOf("month").format("YYYY-MM-DD"),
  prepBy: emp_id,
  checkedBy: +emp_id,
  approvedBy: null,
});

const getDetails = async () => {
  const response = await contractualsStore.getAllContractuals();

  tab.value = "";
  statusTab.value = "1";
  rows.value = dump_val.value = response;

  loading.value = false;
};

const tagAsInactive = async () => {
  loading.value = true;

  if (row_id.value == null) {
    $q.notify({
      type: "negative",
      message: "Please select a contractual to tag as inactive.",
    });
    loading.value = false;
    return;
  }
  try {
    const response = await contractualsStore.tagAsInactive(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    await getDetails();
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "An error occurred."}`,
    });
  }

  loading.value = false;
};

const generateCertificate = async (type) => {
  loading.value = true;

  try {
    const response = await contractualsStore.generateCertificate({
      ...formData,
    });

    openBlobUrl(response, "intern_certificate_" + formData.Employee);
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${e?.response?.data?.message || "An error occurred."}`,
    });
  }

  loading.value = false;
  return;
};

const dialog = reactive({
  show: false,
  action: null,
  title: "Tag this personnel as Inactive?",
  label: "Save",
  icon: "info",
});

const overtimeDialog = reactive({
  show: false,
  label: "Save",
  title: "File Overtime for this personnel",
  icon: "info",
  formData: {
    Employee: null,
    dates: [],
  },
});

const confirmAction = (id, type) => {
  row_id.value = id;
  if (type == "printing") {
    formData.Employee = id;
    extractDialog.value = true;
  } else if (type == "edit") {
    link.edit_page(id);
  } else if (type == "overtime") {
    overtimeDialog.show = true;
    overtimeDialog.formData.Employee = id;
  } else {
    formData.Employee = id;
    dialog.title =
      type == "tagging"
        ? "Tag this Contractual as Inactive?"
        : "Generate Certificate?";
    dialog.label = type == "tagging" ? "Save" : "Generate";
    dialog.action = type == "tagging" ? tagAsInactive : generateCertificate;
    dialog.show = true;
  }
  return;
};

onMounted(async () => {
  await getDetails();
});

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

const extractLogs = async (type) => {
  loading.value = true;

  try {
    const response = await contractualsStore.extractTimeLogs({
      ...formData,
      reporttype: type,
    });

    if (type == "print") {
      openBlobUrl(response, "non_regular_personnel_logs_" + formData.Employee);
    } else {
      //csv
      exportDataToCSV(
        response,
        "non_regular_personnel_logs_" + formData.Employee
      );
    }
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${e?.response?.data?.message || "An error occurred."}`,
    });
  }

  loading.value = false;
  return;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.type == newVal);

      if (statusTab.value != "") {
        rows.value = rows.value.filter(
          (row) => row.is_active == statusTab.value
        );
      }
      return;
    }

    statusTab.value = "1";
  }
);

watch(
  () => statusTab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.is_active == newVal);

      if (tab.value != "") {
        rows.value = rows.value.filter((row) => row.type == tab.value);
      }
      return;
    }
  }
);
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
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Contractual
          </q-tooltip>
        </q-btn>

        <q-space />

        <q-input
          class="q-pl-md"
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

        <div class="full-width">
          <!-- Category Tabs -->
          <q-tabs
            v-model="tab"
            narrow-indicator
            dense
            align="center"
            class="text-secondary"
          >
            <q-tab name="" label="All" />
            <q-tab name="intern" label="INTERN" />
            <q-tab name="sec" label="SEC" />
            <q-tab name="fav" label="FAV" />
          </q-tabs>

          <!-- Status Tabs -->
          <q-tabs
            v-model="statusTab"
            narrow-indicator
            dense
            align="center"
            class="text-primary"
          >
            <q-tab name="1" label="ACTIVE" />
            <q-tab name="0" label="INACTIVE" />
          </q-tabs>
        </div>
      </template>

      <template v-slot:body-cell-type="props">
        <q-td :props="props">
          <ChipStatus :status="props.row.type" />
        </q-td>
      </template>

      <template v-slot:body-cell-is_active="props">
        <q-td :props="props">
          <ChipStat :status="+props.row.is_active" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td :props="props">
          <q-btn
            dense
            flat
            round
            icon="edit"
            @click="confirmAction(props.row.empid, 'edit')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Data
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            flat
            round
            :color="props.row.is_active == 1 ? 'red' : 'green'"
            icon="change_circle"
            @click="confirmAction(props.row.empid, 'tagging')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.is_active == 1 ? "Tag as Inactive" : "Tag as Active"
              }}
            </q-tooltip>
          </q-btn>

          <q-btn-dropdown dense icon="print" outline>
            <q-list class="q-pa-sm" align="left" style="font-size: medium">
              <q-item
                clickable
                @click="confirmAction(props.row.empid, 'printing')"
              >
                <q-item-section avatar>
                  <q-avatar icon="print" color="black" text-color="white" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Extract Logs</q-item-label>
                </q-item-section>
              </q-item>
              <q-item
                v-if="props.row.type == 'intern'"
                clickable
                @click="confirmAction(props.row.empid, 'overtime')"
              >
                <q-item-section avatar>
                  <q-avatar icon="more_time" color="black" text-color="white" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>File Overtime</q-item-label>
                </q-item-section>
              </q-item>
              <q-item
                v-if="props.row.type == 'intern'"
                clickable
                @click="confirmAction(props.row.empid, 'certificate')"
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="assignment_add"
                    color="black"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Generate Certificate</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </q-td>
      </template>
    </q-table>

    <FormDialog :dialog="dialog" />

    <!-- dialog for extraction -->
    <q-dialog v-model="extractDialog" persistent>
      <q-card style="width: 1100px; max-width: 80vw">
        <q-card-section class="row items-center">
          <q-avatar :icon="'print'" color="primary" text-color="white" />
          <span class="q-ml-sm">Extract Logs</span>
        </q-card-section>
        <q-card-section>
          <p>Details</p>
          <div class="q-ma-sm row w-full">
            <ContractualSelector
              readonly
              :data="formData"
              :css="'col-xs-12 col-md-4'"
              :customLabel="'Employee'"
            />
            <q-input
              outlined
              v-model="formData.dateFrom"
              label="From Date"
              readonly
              class="q-pa-md col-xs-12 col-md-4"
            >
              <template v-slot:append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="formData.dateFrom" mask="YYYY-MM-DD">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>

            <q-input
              outlined
              v-model="formData.dateTo"
              label="To Date"
              readonly
              class="q-pa-md col-xs-12 col-md-4"
            >
              <template v-slot:append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="formData.dateTo" mask="YYYY-MM-DD">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <p>Signatories</p>
          <div class="q-ma-sm row w-full">
            <EmployeeSelector
              :data="formData"
              :css="'col-xs-12 col-md-6'"
              :customLabel="'Checked By'"
              :model="'checkedBy'"
            />
            <EmployeeSelector
              :data="formData"
              :css="'col-xs-12 col-md-6'"
              :customLabel="'Approved By'"
              :model="'approvedBy'"
            />
          </div>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn
            icon="close"
            label="Close"
            color="red"
            v-close-popup
            @click="
              () => {
                extractDialog = !extractDialog;
                formData.Employee = null;
              }
            "
          />

          <q-btn
            label="Extract To PDF"
            color="primary"
            @click="extractLogs('print')"
          />
          <q-btn
            label="Extract to Excel"
            color="primary"
            @click="extractLogs('excel')"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <LoadingComponent :loading="loading" />
    <OvertimeDialog :dialog="overtimeDialog" />
  </PageWrapper>
</template>
