<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { usePositionStore } from "../../../stores/Libraries/Positions/position-store";
import ExcelUploadDialog from "src/components/CustomDialogs/ExcelUploadDialog.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const positionStore = usePositionStore();
const link = redirect();
const emp_id = SessionStorage.getItem("auth-store");

const getDetails = async () => {
  const response = await positionStore.getAllPositions();
  return response;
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
    const response = await positionStore.uploadExcelFile(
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

const printPositionDetails = async (position_id) => {
  loading.value = true;
  try {
    const response = await positionStore.printPositionDetails(position_id);

    const { responseURL } = response?.request;

    if (responseURL) {
      const win = window.open(
        responseURL,
        `job_description_${position_id}`,
        "width=800,height=600"
      );
      if (win) {
        win.focus();
      } else {
        $q.notify({
          type: "negative",
          message: "Print-out failed to open, Please allow popups.",
        });
      }
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Error printing position details.",
    });
  }

  loading.value = false;
  return;
};
const confirmAction = (val, type) => {
  $q.dialog({
    title: "Confirmation",
    message: `Are you sure you want to ${type} the details of this position?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    if (type === "edit") {
      link.edit_page(val.PosID);
    } else if (type === "print") {
      //print
      await printPositionDetails(val.PosID);
    }
  });
};

const confirmItemClick = (type) => {
  if (type === "upload") {
    $q.dialog({
      title: "Confirmation",
      message: `Are you sure you want to upload positions via excel?`,
      cancel: true,
      persistent: true,
    }).onOk(() => {
      switch (type) {
        case "upload":
          excel_upload_dialog.header = [
            "Position : 'position'",
            "Job Classification : 'jobclass'",
          ];
          excel_upload_dialog.type = "positions";
          excel_upload_dialog.action = uploadExcel;
          excel_upload_dialog.title = `Upload ${excel_upload_dialog.type} excel.`;
          excel_upload_dialog.show = true;
          break;
        default:
          link.add_page();
          break;
      }
    });
  }
};

onMounted(async () => {
  rows.value = await getDetails();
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
          label="New Position"
          @click="confirmItemClick('new')"
        >
          <q-list>
            <q-item clickable v-close-popup @click="confirmItemClick('upload')">
              <q-item-section avatar>
                <q-avatar
                  icon="upload_file"
                  color="primary"
                  text-color="white"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label>Positions </q-item-label>
                <q-item-label caption>Upload Excel</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="info" color="green" />
              </q-item-section> </q-item></q-list
        ></q-btn-dropdown>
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
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="confirmAction(props.row, 'edit')"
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
            @click="confirmAction(props.row, 'print')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Job Description
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <ExcelUploadDialog :dialog="excel_upload_dialog" />
  </PageWrapper>
</template>
