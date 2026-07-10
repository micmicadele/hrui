<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, watch } from "vue";
import { columns } from "./constants/columns";
import ChipStatus from "src/pages/Employee/Certificate/components/ChipStatus.vue";
import { useCertificateStore } from "src/stores/Employee/Certificate/certificate-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { copyText } from "src/hooks/dataManipulation";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import TableActionButtons from "src/components/tables/TableActionButtons.vue";
import CertificateTableToolbar from "./components/CertificateTableToolbar.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const certificateStore = useCertificateStore();
const emp_id = SessionStorage.getItem("auth-store");
const tab = ref("");
const year = ref(new Date().getFullYear());
const dump_val = ref([]);
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const getDetails = async () => {
  const response = await certificateStore.getAllTrainings(year.value, emp_id);

  return response;
};

const printCertificate = async (dt) => {
  loading.value = true;

  try {
    const response = await certificateStore.printCertificate(dt.id, dt.empid);
    notifySuccess("Printing Certificate, please wait...");
    openBlobUrl(response, "event_with_id_#_" + dt.id);
  } catch (error) {
    notifyError(error, "Printing failed, please try again!");
  }
  loading.value = false;
};

const getRowActions = (row) => [
  {
    key: "print",
    icon: "print",
    disable: row.status != 1,
    tooltip: "Print Certificate",
  },
];

const handleTableAction = (action, row) => {
  if (action === "print") {
    printCertificate({
      id: row.event_id,
      empid: row.empid,
    });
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

watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      rows.value = await getDetails();
      dump_val.value = await rows.value;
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
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <CertificateTableToolbar
          :filter="filter"
          :tab="tab"
          :year="year"
          @update:filter="filter = $event"
          @update:tab="tab = $event"
          @update:year="year = $event"
        />
      </template>

      <template v-slot:body-cell-type_of_event="props">
        <q-td :props="props">
          <q-btn
            v-if="props.row.type_of_event == 1"
            dense
            round
            flat
            icon="content_copy"
            align="center"
            @click="copyText(props.row.meeting_id)"
          >
          </q-btn>
          {{
            props.row.type_of_event == 1 ? "Via Zoom (Online)" : "Face to Face"
          }}
          <q-tooltip
            v-if="props.row.type_of_event == 2"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.location }}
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
          <TableActionButtons
            :actions="getRowActions(props.row)"
            @action="handleTableAction($event, props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
