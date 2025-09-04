<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useAPEStore } from "src/stores/Tasks/APE/ape-store";
import ChipStatus from "./components/ChipStatus.vue";
import { classColors } from "./constants/options";
import APEFilter from "src/components/CustomDialogs/APEFilter.vue";
import APEExcel from "src/components/CustomDialogs/APEExcel.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const apeStore = useAPEStore();
const link = redirect();
const row_id = ref();
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);

const filter_val = {
  type: "year",
  division: "",
  empId: "",
  year: new Date().getFullYear(),
};

const filterVal = reactive(filter_val);

const initialVal = {
  type: "Individual",
  division: "",
  empId: "",
  yearFrom: new Date().getFullYear(),
  yearTo: new Date().getFullYear(),
  class: "",
};

const data = reactive(initialVal);

const getDetails = async (year) => {
  return await apeStore.getAllAPE(year);
};

const filterTable = async () => {
  isLoading.value = true;

  try {
    let response = [];

    console.log(filterVal.type);
    if (filterVal.type == "division") {
      response = await apeStore.getAllAPEByDivision(filterVal.division);
    }

    if (filterVal.type == "employee") {
      response = await apeStore.getALLAPEByEmpid(filterVal.empId);
    }

    if (filterVal.type == "year") {
      response = await apeStore.getAllAPE(filterVal.year);
    }

    if (response.length > 0) {
      $q.notify({
        type: "positive",
        message: `Loading Data now....`,
      });

      rows.value = response;
      dump_val.value = response;
      data.year = new Date().getFullYear();
      data.division = "";
      data.empId = "";
      data.type = "year";
    } else {
      rows.value = [];
      dump_val.value = [];
      $q.notify({
        type: "negative",
        message: `No Data`,
      });
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  isLoading.value = false;
};

const tagAPEasDone = async () => {
  isLoading.value = true;

  try {
    const response = await apeStore.tagAPEasDone(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails(filterVal.year);
    dump_val.value = await rows.value;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
};

const generateExcel = async () => {
  isLoading.value = true;

  if (data.type == "Individual" && data.empId == "") {
    $q.notify({
      type: "negative",
      message: "Oops, you forgot to select an employee.",
    });
    isLoading.value = false;
    return;
  }

  if (data.type == "Division" && data.division == "") {
    $q.notify({
      type: "negative",
      message: "Oops, you forgot to select a division.",
    });
    isLoading.value = false;
    return;
  }

  if (data.type == "Class" && data.class == "") {
    $q.notify({
      type: "negative",
      message: "Oops, you forgot to select a class.",
    });
    isLoading.value = false;
    return;
  }
  try {
    const response = await apeStore.generateExcel(data);

    if (response.length > 0) {
      $q.notify({
        type: "positive",
        message: `Downloading Excel now....`,
      });

      exportDataToCSV(response, `APE-${data.type}-EXCEL`);
      data.class = "";
      data.division = "";
      data.empId = "";
      data.type = "Individual";
    } else {
      $q.notify({
        type: "negative",
        message: `No Data`,
      });
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  isLoading.value = false;
};

const printNotice = async (EmpID, year) => {
  isLoading.value = true;
  const formData = {
    empId: EmpID,
    year: year,
  };

  try {
    const print = await apeStore.printNoticeForAPE({
      EmpID: formData.empId,
      year: formData.year,
    });

    const { responseURL } = print?.request;

    if (responseURL) {
      window.open(
        responseURL,
        `NOTICE_OF_FOLLOW_UP_${formData.empId}_${formData.year}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${e.response.data.message}`,
    });
  }

  isLoading.value = false;
};

const excel_dialog = reactive({
  show: false,
  action: generateExcel,
  data: data,
  icon: "download",
  title: "Generate Excel?",
  label: "Confirm",
});

const filter_dialog = reactive({
  show: false,
  action: filterTable,
  data: filterVal,
  icon: "filter_alt",
  title: "Filter?",
  label: "Confirm",
});

const ape_done_dialog = reactive({
  show: false,
  action: tagAPEasDone,
  icon: "publish",
  title: "Tag this APE as done?",
  label: "Confirm",
});

const confirmAction = (type, val) => {
  switch (type) {
    case "filter":
      filter_dialog.show = true;
      break;
    case "excel":
      excel_dialog.show = true;
      break;
    case "done":
      ape_done_dialog.show = true;
      row_id.value = val;
      break;
  }
};

//for type filter
watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.medical == newVal);
    }
  }
);

onMounted(async () => {
  rows.value = await getDetails(filterVal.year);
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
      row-key="id"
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

        <q-space />
        <q-tabs
          v-if="!$q.screen.lt.md"
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Pending"
            label="Pending"
          />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Class A"
            label="Class A"
          />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Class B"
            label="Class B"
          />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Class C"
            label="Class C"
          />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Class D"
            label="Class D"
          />
        </q-tabs>

        <q-space />
        <q-btn
          color="primary"
          dense
          flat
          icon="archive"
          align="center"
          @click="confirmAction('excel', null)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Generate Excel
          </q-tooltip>
        </q-btn>
        <q-btn
          color="primary"
          dense
          flat
          icon="filter_alt"
          align="center"
          @click="confirmAction('filter', null)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Filter Table
          </q-tooltip>
        </q-btn>
        <!-- Search -->
        <q-input
          class="col-xs-12 col-md-2 q-pa-md"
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
      </template>

      <template v-slot:body-cell-medical="props">
        <q-td :props="props" v-bind:class="classColors[props.row.medical]">
          {{ props.row.medical }}
        </q-td>
      </template>
      <template v-slot:body-cell-followUpMedical="props">
        <q-td
          :props="props"
          v-bind:class="classColors[props.row.followUpMedical]"
        >
          {{ props.row.followUpMedical }}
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
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ "Edit" }}
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="
              props.row.deadlineMedical != '' &&
              props.row.deadlineMedical != null &&
              (props.row.status == 0 || props.row.status == 2)
            "
            dense
            round
            flat
            icon="print"
            align="center"
            @click="printNotice(props.row.empId, props.row.year)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Notice
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="props.row.status == 0 || props.row.status == 2"
            dense
            round
            flat
            icon="publish"
            align="center"
            @click="confirmAction('done', props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Tag APE as Done
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="ape_done_dialog" />
    <APEFilter :dialog="filter_dialog" />
    <APEExcel :dialog="excel_dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
