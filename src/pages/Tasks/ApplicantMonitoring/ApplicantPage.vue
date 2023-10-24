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
import PrintForm from "src/components/PrintForm.vue";

const router = useRouter();
const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const applicantStore = useApplicantStore();
const link = redirect();
const row_id = ref();
const mrfID = router.currentRoute.value.params.mrfid;
const print_data = ref();
const isLoading = ref(false);
const is_hr = SessionStorage.getItem("is_hr");

const tab = ref("");
const dump_val = ref([]);

const printData = reactive({
  reportType: "Applicant-Monitoring",
  printing: false,
});

const getDetails = async () => {
  return await applicantStore.getAllApplicants(mrfID);
};

const printApplicant = async () => {
  isLoading.value = true;
  try {
    const response = await applicantStore.printApplicant(row_id.value);
    printData.printing = !printData.printModal;
    print_data.value = response.data;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  isLoading.value = false;
};

const deleteApplicant = async () => {
  isLoading.value = true;
  try {
    const response = await applicantStore.deleteApplicant(row_id.value);

    rows.value = await getDetails();
    dump_val.value = await rows.value;

    $q.notify({
      type: "positive",
      message: response.data.message,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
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

const DeleteDialog = reactive({
  show: false,
  action: deleteApplicant,
  icon: "delete",
  title: "Delete Applicant Info?",
  label: "Confirm",
});

const confirmPrinting = (id) => {
  dialog.show = true;
  row_id.value = id;
};

const confirmDelete = (id) => {
  DeleteDialog.show = true;
  row_id.value = id;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    filter.value = newVal;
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
        <q-btn
          :disable="is_hr == 1 ? false : true"
          dense
          flat
          icon="add"
          label="New"
          color="indigo-14"
          @click="link.add_page()"
        />
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name=""
            label="All Applicants"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Interview"
            label="Interview Status"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Hired"
            label="Hired Applicants"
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
            @click="link.edit_page(mrfID, props.row.id)"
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
            @click="confirmPrinting(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Applicant Information
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="is_hr == 1"
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirmDelete(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete Applicant Information
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="DeleteDialog" />
    <FormDialog :dialog="dialog" />
    <PrintForm :data="print_data" :printData="printData" />
    <q-inner-loading
      :showing="isLoading"
      label="Please wait..."
      label-class="secondary"
      label-style="font-size: 1.1em"
    >
      <q-spinner-cube size="150px" color="indigo-14" />
    </q-inner-loading>
  </PageWrapper>
</template>
