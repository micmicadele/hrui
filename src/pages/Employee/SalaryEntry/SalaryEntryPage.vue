<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useSalaryEntryStore } from "../../../stores/Employee/SalaryEntry/salary-entry-store";
import ChipStatus from "src/components/ChipStatus.vue";
import SalaryEntry from "src/components/CustomDialogs/SalaryEntry.vue";
import { redirect } from "./constants/route-names";
import ExcelUploadDialog from "src/components/CustomDialogs/ExcelUploadDialog.vue";

const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const salaryEntryStore = useSalaryEntryStore();
const selectedRow = ref("");
const link = redirect();
const tab = ref("");
const rows = ref([]);
const dump_val = ref([]);
const emp_id = SessionStorage.getItem("hr_emp_id");

const popupData = reactive({
  currentData: null,
  info_modal: false,
});

const viewStatus = async () => {
  try {
    const response = await salaryEntryStore.getSalaryInfo(
      selectedRow.value.EmpID
    );

    popupData.currentData = response;
    popupData.info_modal = true;
    return;
  } catch (e) {
    //
    popupData.currentData = null;

    selectedRow.value = "";

    $q.notify({
      type: "negative",
      message: `No Data found.`,
    });
  }
};

const dialog = reactive({
  show: false,
  action: viewStatus,
  icon: "visibility",
  title: "View Employee's Salary Details?",
  label: "View Salary",
});

const showDialog = (data) => {
  dialog.show = true;
  selectedRow.value = data;
};

const getDetails = async () => {
  const response = await salaryEntryStore.getEmployees();
  rows.value = response;
  dump_val.value = response;

  loading.value = false;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.LevelID == newVal);
    } else {
      rows.value = dump_val.value;
    }
  }
);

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
    const response = await salaryEntryStore.uploadExcelFile(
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
    await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "An error occurred"}`,
    });
  }

  loading.value = false;
  return;
};

const excel_upload_dialog = reactive({
  show: false,
  header: ["Employee ID : 'empid'", "Basic Salary : 'salary'"],
  type: "salary",
  callType: "preview",
  action: uploadExcel,
  data: { file: null },
  icon: "upload_file",
  title: "Upload excel file!",
  label: "Upload",
});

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
        <q-btn
          color="primary"
          icon="upload"
          label="Upload Excel File"
          @click="() => (excel_upload_dialog.show = true)"
        >
        </q-btn>
        <q-space />

        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Executives" />
          <q-tab :ripple="{ color: 'primary' }" name="2" label="Managers" />
          <q-tab :ripple="{ color: 'primary' }" name="3" label="Supervisors" />
          <q-tab :ripple="{ color: 'primary' }" name="4" label="Rank & File" />
          <q-tab :ripple="{ color: 'primary' }" name="4.1" label="Consultant" />
        </q-tabs>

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

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="visibility"
            align="center"
            @click="showDialog(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              View Salary Details
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.EmpID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Salary
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
    <ExcelUploadDialog :dialog="excel_upload_dialog" />
    <!-- Dialog -->
    <SalaryEntry :dialog="popupData" />
  </PageWrapper>
</template>
