<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useProRateStore } from "src/stores/Employee/ProRate/pro-rate-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import ExcelUploadDialog from "src/components/CustomDialogs/ExcelUploadDialog.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";

const $q = useQuasar();
const link = redirect();
const { openBlobUrl } = usePrintBlob();
const empid = SessionStorage.getItem("auth-store");
const utility = reactive({
  loading: false,
  filter: "",
  dateFilter: { from: null, to: null, input: "", model: "" },
  data: { rows: [], dump: [] },
});

const { fetchData, printReport, submitForm } = useProRateStore();

const getDetails = async () => {
  try {
    utility.loading = true;

    const response = await fetchData(
      { dateFrom: utility.dateFilter.from, dateTo: utility.dateFilter.to },
      "dashboard"
    );

    utility.data.rows = utility.data.dump = response.data;
  } catch (error) {
    utility.data.rows = utility.data.dump = [];
    console.error("Error fetching data:", error);
  } finally {
    utility.loading = false;
  }
};

const uploadExcel = async () => {
  utility.loading = true;

  const formData = new FormData();

  formData.append("file", excel_upload_dialog.data.file);
  formData.append("UserID", emp_id);

  if (excel_upload_dialog.data.file == null) {
    $q.notify({
      type: "negative",
      message: `Please upload a file!`,
    });
    utility.loading = false;
    return;
  }

  try {
    const response = await submitForm(formData, "upload-excel");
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

  utility.loading = false;
  return;
};

const excel_upload_dialog = reactive({
  show: false,
  header: [
    "Employee ID : 'empid'",
    "New Salary : 'newsalary'",
    "Effectivity Date : 'effectivitydate'",
    "Cutoff Date : 'cutoffdate'",
  ],
  callType: "preview",
  type: "pro-rate",
  action: uploadExcel,
  data: { file: null },
  icon: "upload_file",
  title: "Upload excel file!",
  label: "Upload",
});

const print = async (id) => {
  try {
    utility.loading = true;
    const response = await printReport({ uid: id }, "report");

    openBlobUrl(response, "ProRate Report #" + id);
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Error generating report.",
    });
    console.error("Error fetching data:", error);
  } finally {
    utility.loading = false;
  }
};

const removeData = async (id) => {
  try {
    utility.loading = true;

    const response = await submitForm({ uid: id, UserID: empid }, "delete");

    $q.notify({
      type: "positive",
      message: response?.data?.message ?? "Success",
    });
    await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Error generating report.",
    });
    console.error("Error fetching data:", error);
  } finally {
    utility.loading = false;
  }
};

const confirmAction = async (type, val = null) => {
  return await $q
    .dialog({
      title: "Confirmation",
      message: "Are you sure?",
      cancel: true,
      persistent: true,
    })
    .onOk(() => {
      switch (type) {
        case "upload":
          uploadExcelFile();
          break;
        case "edit":
          link.edit_page(val);
          break;
        case "print":
          print(val);
          break;
        case "delete":
          removeData(val);
          break;
        case "add":
          link.add_page();
          break;
        case "upload-excel":
          excel_upload_dialog.show = true;
          break;
      }
    });
};

onMounted(async () => {
  await getDetails();
});

watch(
  () => utility.dateFilter.model,
  async (newVal) => {
    if (newVal) {
      const dates = newVal;
      if (dates && typeof dates === "object" && "from" in dates) {
        utility.dateFilter.from = dates.from;
        utility.dateFilter.to = dates.to || dates.from;
        utility.dateFilter.input =
          dates.from + (dates.to ? " to " + dates.to : "");
      } else {
        // Otherwise just use newVal directly
        utility.dateFilter.from = newVal;
        utility.dateFilter.to = newVal;
        utility.dateFilter.input = newVal;
      }
    } else {
      utility.dateFilter.from = null;
      utility.dateFilter.to = null;
      utility.dateFilter.input = "";
    }
    await getDetails();
    return;
  }
);
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="utility.data.rows"
      :columns="columns"
      row-key="uid"
      :filter="utility.filter"
      :loading="utility.loading"
      :rows-per-page-options="[10, 20, 30, 40, 50, 100]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn-dropdown color="primary" label="Actions">
          <q-list>
            <q-item clickable v-close-popup @click="confirmAction('add', null)">
              <q-item-section avatar>
                <q-avatar icon="add" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>New Entry</q-item-label>
              </q-item-section>
            </q-item>
            <!-- <q-item
              clickable
              v-close-popup
              @click="confirmAction('upload-excel', null)"
            >
              <q-item-section avatar>
                <q-avatar icon="upload" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Upload Excel</q-item-label>
              </q-item-section>
            </q-item> -->
          </q-list>
        </q-btn-dropdown>
        <q-space />
        <q-input
          outlined
          borderless
          dense
          debounce="300"
          v-model="utility.dateFilter.input"
          label="Filter by Date"
          readonly
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  mask="YYYY-MM-DD"
                  v-model="utility.dateFilter.model"
                  range
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          class="q-pl-sm"
          borderless
          dense
          debounce="300"
          v-model="utility.filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-posted="props">
        <q-td :props="props">
          <q-chip
            color="green"
            size="12px"
            text-color="white"
            v-show="props.row.posted == 1"
          >
            Posted
          </q-chip>
          <q-chip
            color="orange"
            size="12px"
            text-color="white"
            v-show="props.row.posted == 0"
          >
            Unposted
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            :disable="props.row.posted != 0"
            flat
            icon="edit"
            align="center"
            @click="confirmAction('edit', props.row.uid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.posted != 0
                  ? "Cannot Edit Posted Record"
                  : "Edit Record"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            :disable="props.row.posted != 0"
            flat
            icon="delete"
            align="center"
            @click="confirmAction('delete', props.row.uid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.posted != 0
                  ? "Cannot Remove Posted Record"
                  : "Remove Record"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction('print', props.row.uid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Report
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <ExcelUploadDialog :dialog="excel_upload_dialog" />
    <LoadingComponent :isSubmitting="utility.loading" />
  </PageWrapper>
</template>
