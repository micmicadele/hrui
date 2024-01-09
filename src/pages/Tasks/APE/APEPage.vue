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
const year = ref(new Date().getFullYear());
const isLoading = ref(false);

const tab = ref("");
const dump_val = ref([]);

const initialVal = {
  type: "Individual",
  division: "",
  empId: "",
  year: new Date().getFullYear(),
  class: "",
};

const data = reactive(initialVal);

const getDetails = async (year) => {
  return await apeStore.getAllAPE(year);
};

const tagAPEasDone = async () => {
  isLoading.value = true;

  try {
    const response = await apeStore.tagAPEasDone(row_id.value);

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

const excel_dialog = reactive({
  show: false,
  action: generateExcel,
  data: data,
  icon: "download",
  title: "Generate Excel?",
  label: "Confirm",
});

const ape_done_dialog = reactive({
  show: false,
  action: tagAPEasDone,
  icon: "publish",
  title: "Tag this APE as done?",
  label: "Confirm",
});

const confirmAPEDone = (id) => {
  ape_done_dialog.show = true;
  row_id.value = id;
};

const confirmExcel = () => {
  excel_dialog.show = true;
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

// for year filter
watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      tab.value = "";
      rows.value = await getDetails(year.value);
      dump_val.value = await rows.value;
      loading.value = false;
    }
  }
);

onMounted(async () => {
  rows.value = await getDetails(year.value);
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
          color="indigo-14"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Entry
          </q-tooltip>
        </q-btn>

        <q-btn
          color="indigo-14 q-pl-md"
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
          <q-tab :ripple="{ color: 'indigo-14' }" name="" label="All" />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Pending"
            label="Pending"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Class A"
            label="Class A"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Class B"
            label="Class B"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Class C"
            label="Class C"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Class D"
            label="Class D"
          />
        </q-tabs>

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
        <!-- Search -->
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
            v-if="props.row.status == 0"
            dense
            round
            flat
            icon="publish"
            align="center"
            @click="confirmAPEDone(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Tag APE as Done
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="ape_done_dialog" />
    <APEExcel :dialog="excel_dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
