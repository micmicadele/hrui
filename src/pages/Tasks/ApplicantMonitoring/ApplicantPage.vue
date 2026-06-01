<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { useRouter } from "vue-router";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/ApplicantMonitoring/components/ChipStatus.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useApplicantStore } from "src/stores/Tasks/ApplicantMonitoring/applicant-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";
import ExcelUploadDialog from "src/components/CustomDialogs/ExcelUploadDialog.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";

const router = useRouter();
const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const applicantStore = useApplicantStore();
const mrfStore = useMRFStore();
const link = redirect();
const row_id = ref();
const mrfID = router.currentRoute.value.params.mrfid;
const isLoading = ref(false);
const is_hr = SessionStorage.getItem("is_hr");
const emp_id = SessionStorage.getItem("auth-store");
const tab = ref("");
const dump_val = ref([]);
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const getDetails = async () => {
  const response = await applicantStore.getAllApplicants(mrfID);

  rows.value = dump_val.value = response;
  return;
};

const printApplicant = async () => {
  isLoading.value = true;
  try {
    const response = await applicantStore.printApplicant(row_id.value);
    openBlobUrl(response, "applicant-info");
  } catch (error) {
    notifyError(error, "No Data");
  }
  isLoading.value = false;
};

const deleteApplicant = async () => {
  isLoading.value = true;
  try {
    const response = await applicantStore.deleteApplicant(row_id.value);

    rows.value = await getDetails();
    dump_val.value = await rows.value;

    notifySuccess(response.data.message);
  } catch (error) {
    notifyError(error, "No Data");
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: printApplicant,
  icon: "print",
  title: "Print Applicant Info?",
  label: "Confirm",
});

const confirmAction = (id, type = "print") => {
  dialog.show = true;
  row_id.value = id;

  dialog.icon = type;

  switch (type) {
    case "print":
      dialog.action = printApplicant;
      dialog.title = "Print Applicant Info?";
      break;

    case "delete":
      dialog.action = deleteApplicant;
      dialog.title = "Delete Applicant Info?";
      break;
  }
};

const moveToDifferentMRF = async (props) => {
  $q.dialog({
    title: "Enter new MRF number",
    message: "Please provide mrf # below:",
    prompt: {
      model: "",
      type: "number",
      isValid: (val) => val.length > 0 || "MRF # cannot be empty", // Optional validation
      label: "MRF #",
    },
    cancel: true,
    persistent: true, // Prevents closing on click outside
  })
    .onOk(async (data) => {
      const formData = {
        mrfID: data,
        applicantID: props.id,
      };

      try {
        const response = await mrfStore.moveToDiffMRF(formData);

        await getDetails();
        $q.notify({
          type: "positive",
          message:
            response?.data?.message || "Moved to different MRF successfully.",
        });
      } catch (error) {
        $q.notify({
          type: "negative",
          message: `${
            error?.response?.data?.message ||
            "Failed to move to different MRF. Please try again."
          }`,
        });
      }
    })
    .onCancel(() => {
      console.log("Dialog canceled");
    })
    .onDismiss(() => {
      console.log("Dialog dismissed");
    });
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;

    if (newVal == "Cancelled") {
      rows.value = rows.value.filter((v) => v.active == 1);
      return;
    }

    filter.value = newVal;
    return;
  }
);

const excel_upload_dialog = reactive({
  show: false,
  header: [
    "MRF ID : 'rsno'",
    "First Name : 'firstName'",
    "Middle Name : 'middleName'",
    "Last Name : 'lastName'",
    "Status of Employment : 'statusOfEmployment'",
    "Applicant Source : 'applicantSource'",
  ],
  type: "applicants",
  callType: "preview",
  action: null,
  data: { file: null },
  icon: "upload_file",
  title: "Upload excel file!",
  label: "Upload",
});

onMounted(async () => {
  await getDetails();
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <ExcelUploadDialog :dialog="excel_upload_dialog" />
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.mrf_page()"
      />
      <PageTitle />
    </div>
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
              @click="() => (excel_upload_dialog.show = true)"
            >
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
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab
            :ripple="{ color: 'primary' }"
            name=""
            label="All Applicants"
          />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Interview"
            label="Interview Status"
          />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Hired"
            label="Hired Applicants"
          />

          <q-tab
            :ripple="{ color: 'primary' }"
            name="Cancelled"
            label="Cancelled Requests"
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

      <template v-slot:body-cell-applicationStatus="props">
        <q-td :props="props">
          <ChipStatus :status="props.row.applicationStatus" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="is_hr == 1 ? false : true"
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(mrfID, props.row.id, emp_id)"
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
            @click="confirmAction(props.row.id, 'print')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Applicant Information
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="is_hr == 1"
            :disable="props.row.applicationStatus === 'Hired'"
            dense
            round
            flat
            icon="arrow_forward"
            align="center"
            @click="moveToDifferentMRF(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Move to different MRF
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="is_hr == 1"
            :disable="props.row.applicationStatus === 'Hired'"
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirmAction(props.row.id, 'delete')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete Applicant Information
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
