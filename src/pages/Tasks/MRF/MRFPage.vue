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
import {
  Chart,
  PieController,
  BarController,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js'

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
const showCharts = ref(false);
const tab = ref("");
const dump_val = ref([]);


// Register required components
Chart.register(
  PieController,
  BarController,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
)

const barChartCanvas = ref(null)
const pieChartCanvas = ref(null)

let barChartInstance = null
let pieChartInstance = null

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

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(responseURL, "mrf", "status=1,toolbar=1,menubar=1");
    }
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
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

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
    dump_val.value = await rows.value;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  isLoading.value = false;
};

const tagMRFasInactive = async () => {
  isLoading.value = true;
  try {
    const response = await mrfStore.tagMRFasInactive(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
    dump_val.value = await rows.value;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: printMRF,
  icon: "print",
  title: "Print this MRF?",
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
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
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
    const response = await mrfStore.uploadExcelFile(
      formData,
      excel_upload_dialog.type
    );

    $q.notify({
      type: "positive",
      message: `${response?.data?.message || "Excel file uploaded successfully"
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
}

const excel_upload_dialog = reactive({
  show: false,
  header: ["MRF ID : 'rsno'", "Branch Code : 'brcode'", "Request Date : 'rsdate'", "Department : 'department'", "Position : 'position'", "Purpose : 'purpose'", "Nature : 'nature'", "No. of Personnel : 'noofpersonnel'"],
  type: "mrf",
  action: uploadExcel,
  data: { file: null },
  icon: "upload_file",
  title: "Upload excel file!",
  label: "Upload",
});


onMounted(async () => {
  rows.value = await getDetails();
  dump_val.value = await rows.value;
  loading.value = false;
});


const colors = [
  '#42A5F5', // Jan - blue
  '#66BB6A', // Feb - green
  '#FFA726', // Mar - orange
  '#AB47BC', // Apr - purple
  '#EF5350'  // May - red
]


onMounted(() => {
  pieChartInstance = new Chart(pieChartCanvas.value, {
    type: 'pie',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
      datasets: [
        {
          label: 'Active MRF',
          data: [12, 19, 3, 5, 2],
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'bottom'
        }
      }
    }
  })

  barChartInstance = new Chart(barChartCanvas.value, {
    type: 'bar',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
      datasets: [
        {
          label: 'Active MRF',
          data: [12, 19, 3, 5, 2],
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: true
        }
      }
    }
  })
});
</script>
<template>
  <PageWrapper>
    <ExcelUploadDialog :dialog="excel_upload_dialog" />
    <PageTitle />
    <CardContainer v-if="is_hr == 1">
      <div class="row">
        <div class="col-12 q-pa-md">
          <q-expansion-item icon="bar_chart" v-model="showCharts" label="MRF Status"
            caption="Monitor the status of your MRFs here.">
            <q-card>
              <!-- filter button -->
              <q-card-section>
                <div class="row align-items-center justify-center">

                  <div class="col-xs-12 col-md-6 q-pa-md flex flex-center">
                    <div class="chart-container">
                      <canvas ref="barChartCanvas"></canvas>
                    </div>
                  </div>

                  <div class="col-xs-12 col-md-6 q-pa-md flex flex-center">
                    <div class="chart-container">
                      <canvas ref="pieChartCanvas"></canvas>
                    </div>
                  </div>

                </div>
              </q-card-section>

            </q-card>
          </q-expansion-item>
        </div>
      </div>
    </CardContainer>

    <q-table :dense="$q.screen.lt.md" :rows="rows" :columns="columns" row-key="rsno" :filter="filter" :loading="loading"
      :rows-per-page-options="[10, 20, 30, 40, 50, rows.length]" no-data-label="No Records Available.">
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
            <q-item v-if="is_hr == 1" clickable v-close-popup @click="() => (excel_upload_dialog.show = true)">
              <q-item-section avatar>
                <q-avatar icon="upload" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Upload Excel</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
        <q-space />
        <q-tabs v-model="tab" narrow-indicator dense align="justify" class="text-secondary">
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Sourcing" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Interview" />
          <q-tab :ripple="{ color: 'primary' }" name="3" label="Pre-Employment" />
          <q-tab :ripple="{ color: 'primary' }" name="4" label="Hired" />
          <q-tab :ripple="{ color: 'primary' }" name="5" label="For Approval" />
        </q-tabs>
        <q-space />
        <q-btn v-if="is_hr == 1" color="primary " dense flat icon="group" align="center" tooltip="Applicant Pool"
          @click="confirmAction(null, 'pool')">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Show For Pool
          </q-tooltip>
        </q-btn>
        <q-btn v-if="is_hr == 1" color="primary q-pr-md" dense flat icon="archive" align="center"
          tooltip="Generate Excel" @click="confirmAction(null, 'download')">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Generate Excel
          </q-tooltip>
        </q-btn>
        <q-input borderless dense debounce="300" v-model="filter" placeholder="Search">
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
          <q-tooltip v-if="props.row.department" content-class="bg-grey-9 text-white" :offset="[5, 5]">
            {{ props.row.department }}
          </q-tooltip>
        </q-td>
      </template>

      <template v-slot:body-cell-applicant_names="props">
        <q-td :props="props">
          {{ props.row.applicants }}
          <q-tooltip v-if="props.row.applicant_names" content-class="bg-grey-9 text-white" :offset="[5, 5]">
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
          <q-btn dense round flat icon="print" align="center" @click="confirmAction(props.row.rsno, 'print')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print MRF
            </q-tooltip>
          </q-btn>
          <q-btn v-if="+props.row.status !== 5" dense round flat icon="group" align="center"
            @click="link.see_applicants(props.row.rsno)">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Applicant Monitoring
            </q-tooltip>
          </q-btn>
          <q-btn v-if="+props.row.status === 5 || is_hr == 1" dense round flat icon="edit" align="center"
            @click="link.edit_page(props.row.rsno)">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>

          <q-btn v-if="+props.row.status === 5 && is_hr == 1" dense round flat icon="recommend" align="center"
            @click="confirmAction(props.row.rsno, 'recommend')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Approve MRF
            </q-tooltip>
          </q-btn>
          <q-btn v-if="+props.row.status !== 5 && is_hr == 1" dense round flat icon="change_circle" align="center"
            @click="confirmAction(props.row.rsno, 'inactive')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Tag as Inactive
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <ExtractorDialog v-if="dialog.type == 'download'" :dialog="dialog" />
    <ForPool v-if="dialog.type == 'pool'" :dialog="dialog" />
    <FormDialog v-if="dialog.type != 'download' || dialog.type != 'pool'" :dialog="dialog" />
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
