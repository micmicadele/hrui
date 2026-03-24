<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/SkipLevel/components/ChipStatus.vue";
import BoxToolTableToolbar from "./components/9BoxToolTableToolbar.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { use9BoxToolstore } from "src/stores/Tasks/9BoxTool/9-box-tool-store";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import TableActionButtons from "src/components/tables/TableActionButtons.vue";
import TableTruncatedCell from "src/components/tables/TableTruncatedCell.vue";

const rows = ref([]);
const continueAction = ref("no");
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const boxToolStore = use9BoxToolstore();
const link = redirect();
const row_id = ref("");
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);
const year = ref(new Date().getFullYear());
const userLoggedIn = SessionStorage.getItem("auth-store");
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const getDetails = async (year) => {
  return await boxToolStore.getAll9BoxTool(year);
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await boxToolStore.printOverallAssessment(row_id.value);
    openBlobUrl(response, "overall_9_box_assessment_" + row_id.value);
  } catch (error) {
    notifyError(error, "Failed to print, please try again.");
  }
  isLoading.value = false;
};

const printBlankForm = async () => {
  isLoading.value = true;

  try {
    const response = await boxToolStore.printBlankForm(userLoggedIn);
    openBlobUrl(response, "blank_form_9_box_assessment");
  } catch (error) {
    notifyError(error, "Failed to print, please try again.");
  }
  isLoading.value = false;
};

const postAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await boxToolStore.postAssessment(
      row_id.value,
      continueAction.value
    );

    notifySuccess(response.data.message);

    rows.value = await getDetails(year.value);
    dump_val.value = await rows.value;
    tab.value = "";
  } catch (error) {
    notifyError(error);

    if (error?.response?.data?.status == 1) {
      continueAction.value = "yes";

      $q.dialog({
        title: "Continue Posting?",
        message:
          "Some evaluators have not submitted their assessments. Do you want to continue posting the assessment?",
        cancel: true,
        persistent: true,
      }).onOk(async () => {
        await postAssessment();
      });
    }
  }
  isLoading.value = false;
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
  }
};

const getRowActions = (row) => [
  {
    key: "post",
    icon: "publish",
    tooltip: "Post Assessment",
    show: row.status == 0,
  },
  {
    key: "print",
    icon: "print",
    disable: row.status == 0,
    tooltip:
      row.status == 0 ? "Assessment not yet posted" : "Print Results",
  },
  {
    key: "evaluators",
    icon: "group",
    tooltip: "Staff to be Evaluated",
  },
];

const handleTableAction = (action, row) => {
  switch (action) {
    case "evaluators":
      link.evaluators_page(row.id, row.evaluee);
      break;
    default:
      confirmAction(row.id, action);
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
        <BoxToolTableToolbar
          :filter="filter"
          :tab="tab"
          :year="year"
          @add="link.add_page()"
          @print-blank-form="printBlankForm"
          @update:filter="filter = $event"
          @update:tab="tab = $event"
          @update:year="year = $event"
        />
      </template>
      <template v-slot:body-cell-not_posted="props">
        <TableTruncatedCell
          :cell-props="props"
          :text="props.row.not_posted"
          :max-length="24"
          fallback="COMPLETED"
        />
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
    <FormDialog :dialog="dialog" />

    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
