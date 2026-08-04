<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/MRF/components/ChipStatus.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";
import ExtractorDialog from "src/components/CustomDialogs/ExtractorDialog.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { truncateData } from "src/hooks/dataManipulation";
import ForPool from "./components/ForPool.vue";
import ExcelUploadDialog from "src/components/CustomDialogs/ExcelUploadDialog.vue";
import CardContainer from "src/components/CardContainer.vue";
import GraphComponent from "./components/GraphComponent.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const mrfStore = useMRFStore();
const link = redirect();
const row_id = ref();
const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const initialVal = {
  branch: "",
  position: "",
  company: "",
  status: 0,
  type: "Applicants",
};

const data = reactive(initialVal);

const generateData = reactive({
  reportType: "Excel",
  printing: false,
});

const getDetails = async () => {
  if (is_hr == 0) {
    return await mrfStore.getMRFByRequestor(emp_id);
  } else {
    return await mrfStore.getAllMRF();
  }
};

const printMRF = async () => {
  isLoading.value = true;
  try {
    const response = await mrfStore.printMRF(row_id.value);
    openBlobUrl(response, "mrf_" + row_id.value);
  } catch (error) {
    notifyError(error, "No Data");
  }
  isLoading.value = false;
};

const printJobDescription = async () => {
  isLoading.value = true;
  try {
    const response = await mrfStore.printJobDescription(
      row_id.value?.rsno,
      row_id.value?.PosID
    );
    openBlobUrl(response, "jd_" + row_id.value?.rsno);
  } catch (error) {
    notifyError(error, "No Data");
  }
  isLoading.value = false;
};

const generateExcel = async () => {
  isLoading.value = true;
  let report = "POSITIONS-EXCEL";

  if (data.type == "Applicants") {
    if (data.branch == "" && data.position == "" && data.company == "") {
      $q.notify({
        type: "negative",
        message: `Please select at least 1 Parameter`,
      });
      isLoading.value = false;
      return;
    }
  }

  try {
    const response = await mrfStore.generateExcel(data);

    switch (true) {
      case data.type == "Applicants":
        report = "MRF-EXCEL";
        break;

      case data.type == "Status":
        report = "STATUS-EXCEL";
        break;

      default:
        report = "POSITIONS-EXCEL";
        break;
    }

    exportDataToCSV(response.data.data, report);
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }

  data.branch = "";
  data.company = "";
  data.position = "";
  data.status = "";
  isLoading.value = false;
};

const approveMRF = async () => {
  isLoading.value = true;
  try {
    const response = await mrfStore.approveMRF(row_id.value);

    notifySuccess(response.data.message);

    rows.value = await getDetails();
    dump_val.value = await rows.value;
  } catch (error) {
    notifyError(error);
  }

  isLoading.value = false;
};

const tagMRFasInactive = async () => {
  isLoading.value = true;
  try {
    const response = await mrfStore.tagMRFasInactive(row_id.value);

    notifySuccess(response.data.message);

    rows.value = await getDetails();
    dump_val.value = await rows.value;
  } catch (error) {
    notifyError(error);
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: printMRF,
  icon: "print",
  title: "Are you sure?",
  label: "Confirm",
  data: data,
  type: "",
});

const confirmAction = (id, type) => {
  row_id.value = id;
  dialog.show = true;
  dialog.icon = type;
  dialog.type = type;

  switch (type) {
    case "download":
      dialog.action = generateExcel;
      dialog.title = "Generate Excel?";
      break;
    case "print":
      dialog.action = printMRF;
      dialog.title = "Print this MRF?";
      break;

    case "print jd":
      dialog.icon = "print";
      dialog.action = printJobDescription;
      dialog.title = "Print job description?";
      break;
    case "recommend":
      dialog.action = approveMRF;
      dialog.title = "Are you sure you want to Approve this MRF?";
      break;
    case "inactive":
      dialog.icon = "change_circle";
      dialog.action = tagMRFasInactive;
      dialog.title = "Are you sure you want to Tag this MRF as Inactive?";
      break;
    case "pool":
      dialog.action = () => {
        link.applicant_pool();
      };
      dialog.title = "Show Applicants for Pool";
      dialog.icon = "group";
      break;
  }
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "" && newVal != "active") {
      if (newVal == 6) {
        rows.value = rows.value.filter((row) => row.active == 0);
        return;
      }

      rows.value = rows.value.filter(
        (row) => row.status == newVal && row.active != 0
      );
      return;
    }

    if (newVal == "active") {
      rows.value = rows.value.filter(
        (row) => row.status != 6 && row.active != 0
      );
      return;
    }
  }
);

const uploadExcel = async () => {
  loading.value = true;

  const formData = new FormData();

  formData.append("file", excel_upload_dialog.data.file);
  formData.append("UserID", emp_id);
  formData.append("action", excel_upload_dialog.callType);

  if (excel_upload_dialog.data.file == null) {
    $q.notify({
      type: "negative",
      message: `Please upload a file!`,
    });
    loading.value = false;
    return;
  }

  try {
    const response = await mrfStore.uploadExcelFile(
      formData,
      excel_upload_dialog.type
    );

    $q.notify({
      type: "positive",
      message: `${
        response?.data?.message || "Excel file uploaded successfully"
      }`,
    });

    excel_upload_dialog.data.file = null;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "An error occurred"}`,
    });
  }

  loading.value = false;
  return;
};

const headers = {
  mrf: [
    "MRF # : 'rsno'",
    "Branch Code : 'brcode'",
    "Request Date : 'rsdate'",
    "Department : 'department'",
    "Position : 'position'",
    "Purpose : 'purpose'",
    "Nature : 'nature'",
    "No. of Personnel : 'noofpersonnel'",
  ],
  applicants: [
    "MRF # : 'rsno'",
    "First Name: 'firstname'",
    "Middle Name (Optional): 'middlename'",
    "Last Name: 'lastname'",
    "Applicant Source (optional) : 'source'",
    "Applicant Status : 'status'",
  ],
};

const excel_upload_dialog = reactive({
  show: false,
  header: [],
  type: "mrf",
  action: uploadExcel,
  data: { file: null },
  callType: "preview",
  icon: "upload_file",
  title: "Upload excel file!",
  label: "Upload",
});

const openExcelUploadDialog = (type) => {
  excel_upload_dialog.header = headers[type];
  excel_upload_dialog.type = type;
  excel_upload_dialog.show = true;
  return;
};

onMounted(async () => {
  rows.value = await getDetails();
  dump_val.value = await rows.value;
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <ExcelUploadDialog :dialog="excel_upload_dialog" />
    <PageTitle />
    <CardContainer v-if="is_hr == 1">
      <GraphComponent />
    </CardContainer>

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="rsno"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20, 30, 40, 50, rows.length]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn-dropdown color="primary" label="Actions">
          <q-list>
            <q-item clickable v-close-popup @click="link.add_page()">
              <q-item-section avatar>
                <q-avatar icon="save" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>New</q-item-label>
              </q-item-section>
            </q-item>
            <q-item
              v-if="is_hr == 1"
              clickable
              v-close-popup
              @click="openExcelUploadDialog('mrf')"
            >
              <q-item-section avatar>
                <q-avatar icon="upload" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Upload MRF (Excel)</q-item-label>
              </q-item-section>
            </q-item>

            <q-item
              v-if="is_hr == 1"
              clickable
              v-close-popup
              @click="openExcelUploadDialog('applicants')"
            >
              <q-item-section avatar>
                <q-avatar icon="upload" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Upload Applicants (Excel)</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="active" label="Active" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Sourcing" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Interview" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="3"
            label="Pre-Employment"
          />
          <q-tab :ripple="{ color: 'primary' }" name="4" label="Hired" />
          <q-tab :ripple="{ color: 'primary' }" name="5" label="For Approval" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="6"
            label="Inactive Requests"
          />
        </q-tabs>
        <q-space />
        <q-btn
          v-if="is_hr == 1"
          color="primary "
          dense
          flat
          icon="group"
          align="center"
          tooltip="Applicant Pool"
          @click="confirmAction(null, 'pool')"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Show For Pool
          </q-tooltip>
        </q-btn>
        <q-btn
          v-if="is_hr == 1"
          color="primary q-pr-md"
          dense
          flat
          icon="archive"
          align="center"
          tooltip="Generate Excel"
          @click="confirmAction(null, 'download')"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Generate Excel
          </q-tooltip>
        </q-btn>
        <q-input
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

      <template v-slot:body-cell-department="props">
        <q-td :props="props">
          {{
            props.row.department
              ? truncateData(props.row.department, 17)
              : "No Indicated Department"
          }}
          <q-tooltip
            v-if="props.row.department"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.department }}
          </q-tooltip>
        </q-td>
      </template>

      <template v-slot:body-cell-applicant_names="props">
        <q-td :props="props">
          {{ props.row.applicants }}
          <q-tooltip
            v-if="props.row.applicant_names"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.applicant_names }}
          </q-tooltip>
        </q-td>
      </template>

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn-dropdown
            color="black"
            push
            flat
            no-caps
            icon="print"
            label="Print"
          >
            <q-list>
              <q-item
                clickable
                v-close-popup
                @click="confirmAction(props.row.rsno, 'print')"
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="edit_document"
                    color="black"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Request Form</q-item-label>
                </q-item-section>

                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  Print MRF
                </q-tooltip>
              </q-item>

              <q-item
                clickable
                v-close-popup
                @click="
                  confirmAction(
                    { PosID: props.row.PosID, rsno: props.row.rsno },
                    'print jd'
                  )
                "
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="assignment"
                    color="black"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Job Description</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <q-btn
            v-if="+props.row.status !== 5"
            dense
            round
            flat
            icon="group"
            align="center"
            @click="link.see_applicants(props.row.rsno)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Applicant Monitoring
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="
              (+props.row.status === 5 || is_hr == 1) && props.row.active == 1
            "
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.rsno)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>

          <q-btn
            v-if="
              +props.row.status === 5 && is_hr == 1 && props.row.active == 1
            "
            dense
            round
            flat
            icon="recommend"
            align="center"
            @click="confirmAction(props.row.rsno, 'recommend')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Approve MRF
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="
              +props.row.status !== 5 && is_hr == 1 && props.row.active == 1
            "
            dense
            round
            flat
            icon="change_circle"
            align="center"
            @click="confirmAction(props.row.rsno, 'inactive')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Tag as Inactive
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <ExtractorDialog v-if="dialog.type == 'download'" :dialog="dialog" />
    <ForPool v-if="dialog.type == 'pool'" :dialog="dialog" />
    <FormDialog
      v-if="dialog.type != 'download' || dialog.type != 'pool'"
      :dialog="dialog"
    />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>

<style lang="css" scoped>
.chart-container {
  width: 100%;
  max-width: 720px;
  /* same size for both */
  height: 420px;
  /* force square */
  position: relative;
}

.chart-container canvas {
  width: 100% !important;
  height: 100% !important;
}
</style>
