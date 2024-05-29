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
import PrintForm from "src/components/PrintForm.vue";
import ExtractorDialog from "src/components/CustomDialogs/ExtractorDialog.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { truncateData } from "src/hooks/dataManipulation";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const mrfStore = useMRFStore();
const link = redirect();
const row_id = ref();
const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const print_data = ref();
const isLoading = ref(false);

const tab = ref("");
const dump_val = ref([]);

const initialVal = {
  branch: "",
  position: "",
  company: "",
  status: "",
  type: "Applicants",
};

const data = reactive(initialVal);

const printData = reactive({
  reportType: "MRF",
  printing: false,
});

const generateData = reactive({
  reportType: "Excel",
  printing: false,
});

const getDetails = async () => {
  if (is_hr == 0) {
    return await mrfStore.getMRFByRequestor(emp_id);
  } else if (is_hr == 1) {
    return await mrfStore.getAllMRF();
  } else if (is_hr == 2) {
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
  if (data.type == "Status") {
    if (data.status == "") {
      $q.notify({
        type: "negative",
        message: `Please select a status.`,
      });
      isLoading.value = false;
      return;
    }
  }
  try {
    const response = await mrfStore.generateExcel(data);
    if (data.type == "Applicants") {
      exportDataToCSV(response.data.data, `MRF-EXCEL`);
    } else if (data.type == "Status") {
      exportDataToCSV(response.data.data, `STATUS-EXCEL`);
    } else {
      exportDataToCSV(response.data.data, `POSITIONS-EXCEL`);
    }

    generateData.printing = !generateData.printModal;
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
};

const dialog = reactive({
  show: false,
  action: printMRF,
  icon: "print",
  title: "Print this MRF?",
  label: "Confirm",
});

const approve_dialog = reactive({
  show: false,
  action: approveMRF,
  icon: "recommend",
  title: "Are you sure you want to Approve this MRF?",
  label: "Confirm",
});

const excel_dialog = reactive({
  show: false,
  action: generateExcel,
  data: data,
  icon: "download",
  title: "Generate Excel?",
  label: "Confirm",
});

const confirmApproval = (id) => {
  approve_dialog.show = true;
  row_id.value = id;
};

const confirmExcel = () => {
  excel_dialog.show = true;
};

const confirmPrinting = (id) => {
  dialog.show = true;
  row_id.value = id;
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

onMounted(async () => {
  rows.value = await getDetails();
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
      row-key="rsno"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Entry
          </q-tooltip>
        </q-btn>

        <q-btn
          v-if="is_hr == 1"
          color="primary q-pl-md"
          dense
          flat
          icon="autorenew"
          align="center"
          label="Generate Excel"
          @click="confirmExcel"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Generate Excel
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
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="5" label="For Approval" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Sourcing" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Interview" />
          <q-tab :ripple="{ color: 'primary' }" name="2" label="Pool" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="3"
            label="Pre-Employment"
          />
          <q-tab :ripple="{ color: 'primary' }" name="4" label="Hired" />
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

      <template v-slot:body-cell-applicant_names="props">
        <q-td :props="props">
          {{
            props.row.applicant_names
              ? truncateData(props.row.applicant_names, 24)
              : "No Applicants"
          }}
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
          <q-btn
            v-if="+props.row.status === 5 || is_hr == 1"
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
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmPrinting(props.row.rsno)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print MRF
            </q-tooltip>
          </q-btn>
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
            v-if="+props.row.status === 5 && is_hr == 1"
            dense
            round
            flat
            icon="recommend"
            align="center"
            @click="confirmApproval(props.row.rsno)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Approve MRF
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <ExtractorDialog :dialog="excel_dialog" />
    <FormDialog :dialog="dialog" />
    <FormDialog :dialog="approve_dialog" />
    <PrintForm :data="print_data" :printData="printData" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
