<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { use9BoxToolstore } from "src/stores/Tasks/9BoxTool/9-box-tool-store";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import BoxToolEvaluatorToolbar from "./BoxToolEvaluatorToolbar.vue";
import TableActionButtons from "src/components/tables/TableActionButtons.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const boxToolStore = use9BoxToolstore();
const link = redirect();
const router = useRouter();
const row_id = ref("");
const isLoading = ref(false);
const is_hr = SessionStorage.getItem("is_hr");
const headid = router.currentRoute.value.params.headid;
const evaluator = router.currentRoute.value.params.evaluator;

const tab = ref("");
const dump_val = ref([]);
const { openBlobUrl } = usePrintBlob();
const { notifyError } = useAsyncAction();

const getDetails = async () => {
  return await boxToolStore.getEvaluators(headid);
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await boxToolStore.printAssessment(row_id.value);
    openBlobUrl(response, "assessment_no_" + row_id.value);
  } catch (error) {
    notifyError(error, "Failed to print, please try again.");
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
  {
    key: "answer",
    icon: "description",
    disable: row.posted == 1,
    tooltip:
      row.posted == 1 ? "Assessment already posted" : "Answer Assessment",
  },
];

const handleTableAction = (action, row) => {
  switch (action) {
    case "answer":
      link.assessment_page(row.box_tool_head_id, row.empid);
      break;
    case "print":
      confirmPrinting(row.id);
      break;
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
  const currLogged = await sessionStorage.getItem("hr_emp_id");

  if (currLogged == null) {
    console.log("hit");
    await sessionStorage.setItem("hr_emp_id", evaluator);
  }

  rows.value = await getDetails();
  dump_val.value = await rows.value;
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <q-btn
      v-if="is_hr == 1"
      dense
      flat
      round
      color="primary"
      icon="arrow_back"
      class="q-pa-sm q-mr-sm self-center"
      @click="link.evaluators_page(headid, evaluator)"
    />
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
        <BoxToolEvaluatorToolbar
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
