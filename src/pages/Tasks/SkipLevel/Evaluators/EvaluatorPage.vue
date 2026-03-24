<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useSkipLevelStore } from "src/stores/Tasks/SkipLevel/skip-level-store";
import { useRouter } from "vue-router";
import PrintForm from "src/components/PrintForm.vue";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import TableActionButtons from "src/components/tables/TableActionButtons.vue";
import SkipLevelEvaluatorToolbar from "./SkipLevelEvaluatorToolbar.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const skipLevelStore = useSkipLevelStore();
const link = redirect();
const router = useRouter();
const row_id = ref("");
const isLoading = ref(false);
const headid = router.currentRoute.value.params.headid;

const tab = ref("");
const dump_val = ref([]);
const { openBlobUrl } = usePrintBlob();
const { notifyError } = useAsyncAction();

const getDetails = async () => {
  return await skipLevelStore.getEvaluators(headid);
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await skipLevelStore.printAssessment(row_id.value);
    openBlobUrl(response, "skip-level-individual-" + row_id.value);
  } catch (error) {
    notifyError(error, "No Data");
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: printAssessment,
  icon: "print",
  title: "Print Assessment Result?",
  label: "Confirm",
});

const confirmPrinting = (id) => {
  dialog.show = true;
  row_id.value = id;
};

const getRowActions = (row) => [
  {
    key: "print",
    icon: "print",
    disable: row.posted == 0,
    tooltip:
      row.posted == 0 ? "Assessment not yet posted" : "Print Assessment",
  },
];

const handleTableAction = (action, row) => {
  if (action === "print") {
    confirmPrinting(row.id);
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

onMounted(async () => {
  rows.value = await getDetails();
  dump_val.value = await rows.value;
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <q-btn dense flat round color="primary" icon="arrow_back" class="q-pa-sm q-mr-sm self-center"
      @click="link.dashboard_page" />
    <PageTitle />
    <q-table :dense="$q.screen.lt.md" :rows="rows" :columns="columns" row-key="id" :filter="filter" :loading="loading"
      :rows-per-page-options="[10, 20]" no-data-label="No Records Available.">
      <template v-slot:top>
        <SkipLevelEvaluatorToolbar
          :filter="filter"
          @update:filter="filter = $event"
        />
      </template>

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.posted" />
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
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
