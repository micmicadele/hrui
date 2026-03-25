<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { ref } from "vue";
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
import { useAssessmentCampaignDashboard } from "src/composables/useAssessmentCampaignDashboard";

const continueAction = ref("no");
const $q = useQuasar();
const boxToolStore = use9BoxToolstore();
const link = redirect();
const userLoggedIn = SessionStorage.getItem("auth-store");
const { openBlobUrl } = usePrintBlob();
const { notifyError } = useAsyncAction();

const {
  dialog,
  filter,
  getRowActions,
  handleTableAction,
  isLoading,
  loading,
  rows,
  tab,
  year,
} = useAssessmentCampaignDashboard({
  fetchList: boxToolStore.getAll9BoxTool,
  printOverallAssessment: boxToolStore.printOverallAssessment,
  postAssessment: (id) => boxToolStore.postAssessment(id, continueAction.value),
  buildPrintFileName: (id) => `overall_9_box_assessment_${id}`,
  onOpenEvaluators: (row) => link.evaluators_page(row.id, row.evaluee),
  evaluatorsTooltip: "Staff to be Evaluated",
  resetTabOnPost: true,
  handlePostError: async ({ error, retry }) => {
    if (error?.response?.data?.status != 1) {
      return false;
    }

    continueAction.value = "yes";

    $q.dialog({
      title: "Continue Posting?",
      message:
        "Some evaluators have not submitted their assessments. Do you want to continue posting the assessment?",
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      await retry();
    });

    return true;
  },
});

const printBlankForm = async () => {
  isLoading.value = true;

  try {
    const response = await boxToolStore.printBlankForm(userLoggedIn);
    openBlobUrl(response, "blank_form_9_box_assessment");
  } catch (error) {
    notifyError(error, "Failed to print, please try again.");
  } finally {
    isLoading.value = false;
  }
};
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
