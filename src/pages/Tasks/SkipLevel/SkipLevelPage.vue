<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/SkipLevel/components/ChipStatus.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useSkipLevelStore } from "src/stores/Tasks/SkipLevel/skip-level-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { truncateData } from "src/hooks/dataManipulation";
import { exportDataToCSV } from "src/hooks/exportToCSV";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const skipLevelStore = useSkipLevelStore();
const link = redirect();
const row_id = ref("");
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);
const year = ref(new Date().getFullYear());

const getDetails = async (year) => {
  return await skipLevelStore.getAllSkipLevel(year);
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await skipLevelStore.printOverallAssessment(row_id.value);

    const { responseURL } = response?.request;

    window.open(
      responseURL,
      "skip-level-overall-" + row_id.value,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  isLoading.value = false;
};

const postAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await skipLevelStore.postAssessment(row_id.value);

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

const extractExcel = async () => {
  isLoading.value = true;

  try {
    const response = await skipLevelStore.extractExcel(row_id.value);

    $q.notify({
      type: "positive",
      message: `Downloading excel file now...`,
    });

    exportDataToCSV(response, `SKIP_LEVEL_RESULTS_${row_id.value}`);
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response.data.message || "An Error Occured"}`,
    });
  }
  isLoading.value = false;
  return;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "",
});

const confirmAction = (id, type) => {
  dialog.show = true;
  row_id.value = id;

  switch (type) {
    case "print":
      dialog.action = printAssessment;
      dialog.icon = "print";
      dialog.title = "Print Assessment Results?";
      break;
    case "post":
      dialog.action = postAssessment;
      dialog.icon = "publish";
      dialog.title = "Post Assessment Results?";
      break;
    case "extract_excel":
      dialog.action = extractExcel;
      dialog.icon = "publish";
      dialog.title = "Extract Excel Results?";
      break;
  }
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
    } else {
      rows.value = dump_val.value;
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
        <q-btn-dropdown
          split
          color="primary"
          push
          no-caps
          icon="add"
          label="New"
          @click="link.add_page()"
        >
          <q-list>
            <q-item
              clickable
              v-close-popup
              @click="confirmAction(year, 'extract_excel')"
            >
              <q-item-section avatar>
                <q-avatar
                  icon="upload_file"
                  color="primary"
                  text-color="white"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label>Extract Excel</q-item-label>
                <q-item-label caption>Summary of Results</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="info" color="green" />
              </q-item-section>
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Generate Excel file for current year
              </q-tooltip></q-item
            ></q-list
          ></q-btn-dropdown
        >

        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Posted" />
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
      <template v-slot:body-cell-not_posted="props">
        <q-td :props="props">
          {{
            props.row.not_posted
              ? truncateData(props.row.not_posted, 24)
              : "COMPLETED"
          }}
          <q-tooltip
            v-if="props.row.not_posted"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.not_posted }}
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
            v-if="props.row.status == 0"
            dense
            round
            flat
            icon="publish"
            align="center"
            @click="confirmAction(props.row.id, 'post')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Post Assessment
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="props.row.status == 0 ? true : false"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction(props.row.id, 'print')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.status == 0
                  ? "Assessment not yet posted"
                  : "Print Results"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="group"
            align="center"
            @click="link.evaluators_page(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Evaluators
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
