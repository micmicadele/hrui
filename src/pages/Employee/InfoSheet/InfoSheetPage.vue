<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "./components/ChipStatus.vue";
import { useInfoSheetStore } from "src/stores/Employee/InfoSheet/infosheet-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ContributionStatusDialog from "src/components/CustomDialogs/ContributionStatusDialog.vue";
import QRDialog from "src/components/CustomDialogs/QRDialog.vue";
import ExcelUploadDialog from "src/components/CustomDialogs/ExcelUploadDialog.vue";
import ExtractionOfInfo from "./components/ExtractionOfInfo.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const InfoSheetStore = useInfoSheetStore();
const link = redirect();
const isLoading = ref(false);
const tab = ref("Active");
const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const row_val = ref(null);

const dump_val = ref([]);

const getDetails = async () => {
  rows.value = dump_val.value = await InfoSheetStore.getAllEmployees(
    is_hr,
    emp_id
  );

  //default tab
  rows.value = rows.value.filter((row) => row.status == "Active");
  loading.value = false;
  return;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
    }
  }
);

const printPR = async () => {
  loading.value = true;

  try {
    const response = await InfoSheetStore.printPersonnelRecord(row_val.value);

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        `Personnel_Record_${row_val.value}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const dialog = reactive({
  show: false,
  action: null,
  title: "",
  label: "",
  icon: "",
});

const extract_info_dialog = reactive({
  show: false,
});

const qr_dialog = reactive({
  show: false,
  img_url: null,
  EmpID: null,
  title: "Contact Card",
  label: "Ok",
  icon: "perm_contact_calendar",
});

const contri_dialog = reactive({
  show: false,
  action: null,
  details: {
    eSSSstat: "",
    sect: "",
  },
  title: "",
  label: "",
  icon: "",
});

const fetchContriDetails = async () => {
  loading.value = true;

  try {
    const response = await InfoSheetStore.getContributionStatus(row_val.value);

    const { data } = response;

    if (data) {
      contri_dialog.details.eSSSstat = data.eSSSstat;
      contri_dialog.details.sect = data.sect;
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const updateContriStatus = async () => {
  loading.value = true;

  const formData = {
    UserID: emp_id,
    eSSSstat: contri_dialog.details.eSSSstat,
    sect: contri_dialog.details.sect,
  };

  try {
    const response = await InfoSheetStore.updateContriStatus(
      formData,
      row_val.value
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    contri_dialog.show = false;
    contri_dialog.details.eSSSstat = "";
    contri_dialog.details.sect = "";
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const displayContactCard = async () => {
  loading.value = true;
  try {
    let EmpID = row_val.value;

    const response = await InfoSheetStore.fetchGeneratedVCard(EmpID);

    let base64Image = response.data.image;

    // Create a Blob from the base64 image data
    const blob = await fetch(base64Image).then((res) => res.blob());
    qr_dialog.img_url = URL.createObjectURL(blob);
    qr_dialog.EmpID = EmpID;
    qr_dialog.show = true;
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const resetPassword = async () => {
  loading.value = true;
  try {
    const response = await InfoSheetStore.resetUserPassword(row_val.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  loading.value = false;
};

const confirmAction = async (EmpID, type) => {
  row_val.value = EmpID;

  switch (type) {
    case "print":
      dialog.show = true;
      dialog.title = "Print this personnel`s record?";
      dialog.label = "Print";
      dialog.action = printPR;
      dialog.icon = "print";
      break;

    case "vcard":
      dialog.show = true;
      dialog.title = "Create Contact for this personnel?";
      dialog.label = "Generate";
      dialog.action = displayContactCard;
      dialog.icon = "perm_contact_calendar";
      break;

    case "pass":
      dialog.show = true;
      dialog.title = "Reset this user's password?";
      dialog.label = "Reset";
      dialog.action = resetPassword;
      dialog.icon = "lock_reset";
      break;

    case "contri":
      await fetchContriDetails();
      contri_dialog.show = true;
      contri_dialog.title = "Change this personnel`s contribution status?";
      contri_dialog.label = "Change";
      contri_dialog.action = updateContriStatus;
      contri_dialog.icon = "swap_horizontal_circle";
      break;
  }
};

const excel_upload_dialog = reactive({
  show: false,
  header: [],
  type: "",
  action: null,
  data: { file: null },
  icon: "upload_file",
  title: "",
  label: "Upload",
});

const uploadExcel = async () => {
  loading.value = true;

  const formData = new FormData();

  formData.append("file", excel_upload_dialog.data.file);
  formData.append("UserID", emp_id);

  if (excel_upload_dialog.data.file == null) {
    $q.notify({
      type: "negative",
      message: `Please upload a file!`,
    });
    loading.value = false;
    return;
  }

  try {
    const response = await InfoSheetStore.uploadExcelFile(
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

const confirmItemClick = (type) => {
  if (type == "new") {
    link.add_page();
    return;
  }

  excel_upload_dialog.action = uploadExcel;

  switch (type) {
    case "records":
      excel_upload_dialog.header = [
        "Employee ID : 'empid'",
        "Date : 'from'",
        "Company : 'company'",
        "Division : 'division'",
        "Department : 'department'",
        "Position : 'position'",
        "Salary : 'salary'",
        "Remarks : 'remarks'",
      ];
      excel_upload_dialog.type = "employee records";
      break;
    case "awards":
      excel_upload_dialog.header = [
        "Employee ID : 'empid'",
        "Award/Recognition : 'award'",
        "Date : 'date'",
        "Remarks : 'remarks'",
      ];
      excel_upload_dialog.type = "employee awards and recognition";
      break;

    case "class":
      excel_upload_dialog.header = [
        "Employee ID : 'empid'",
        "Job Classification : 'job_classification'",
      ];
      excel_upload_dialog.type = "job classification";
      break;
  }

  excel_upload_dialog.title = `Upload ${excel_upload_dialog.type} excel.`;
  excel_upload_dialog.show = true;
};

onMounted(async () => {
  await getDetails();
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
        <q-btn-group push>
          <!-- new actions -->
          <q-btn
            v-if="is_hr == 1"
            dense
            icon="archive"
            label="Extract Info"
            color="green"
            class="q-px-md"
            @click="extract_info_dialog.show = true"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Extract Employee Information
            </q-tooltip>
          </q-btn>
          <!-- actions -->
          <q-btn-dropdown
            v-if="is_hr == 1"
            split
            color="primary"
            push
            no-caps
            icon="add"
            label="New Employee"
            @click="confirmItemClick('new')"
          >
            <q-list>
              <q-item
                clickable
                v-close-popup
                @click="confirmItemClick('records')"
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="upload_file"
                    color="primary"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Employee Records </q-item-label>
                  <q-item-label caption>Upload Excel</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-icon name="info" color="green" />
                </q-item-section>
              </q-item>

              <q-item
                clickable
                v-close-popup
                @click="confirmItemClick('awards')"
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="upload_file"
                    color="primary"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Employee Awards and Recognitions </q-item-label>
                  <q-item-label caption>Upload Excel</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-icon name="info" color="green" />
                </q-item-section>
              </q-item>

              <q-item
                clickable
                v-close-popup
                @click="confirmItemClick('class')"
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="upload_file"
                    color="primary"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Employee Class </q-item-label>
                  <q-item-label caption>Upload Excel</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-icon name="info" color="green" />
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </q-btn-group>

        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="Active" label="Active" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Inactive"
            label="Inactive"
          />
        </q-tabs>
        <q-space />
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

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="is_hr != 1 && is_hr != 2"
            dense
            round
            flat
            icon="visibility"
            align="center"
            @click="link.edit_page(props.row.EmpID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              View Employee Details
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="is_hr != 1"
            dense
            round
            flat
            icon="swap_horizontal_circle"
            align="center"
            @click="confirmAction(props.row.EmpID, 'contri')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Change Contribution Status
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="is_hr != 1 && is_hr != 2"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction(props.row.EmpID, 'print')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print personnel record
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="is_hr != 1 && is_hr != 2"
            dense
            round
            flat
            icon="contact_page"
            align="center"
            @click="link.records_page(props.row.EmpID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Add Records
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="is_hr != 1 && is_hr != 2"
            dense
            round
            flat
            icon="emoji_events"
            align="center"
            @click="link.awards_page(props.row.EmpID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Add Awards and Recognition
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            :disable="is_hr != 1"
            round
            flat
            icon="perm_contact_calendar"
            align="center"
            @click="confirmAction(props.row.EmpID, 'vcard')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Generate Contact Card QR
            </q-tooltip>
          </q-btn>
          <!-- reset password -->
          <q-btn
            :disable="is_hr != 1"
            dense
            round
            flat
            icon="lock_reset"
            align="center"
            @click="confirmAction(props.row.EmpID, 'pass')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Reset Password
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <LoadingComponent :isSubmitting="isLoading" />
    <QRDialog :dialog="qr_dialog" />
    <ContributionStatusDialog :dialog="contri_dialog" />
    <FormDialog :dialog="dialog" />
    <ExcelUploadDialog :dialog="excel_upload_dialog" />
    <ExtractionOfInfo :dialog="extract_info_dialog" />
  </PageWrapper>
</template>
