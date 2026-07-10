<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/SkipLevel/components/ChipStatus.vue";
import SkipLevelTableToolbar from "src/pages/Tasks/SkipLevel/components/SkipLevelTableToolbar.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useSkipLevelStore } from "src/stores/Tasks/SkipLevel/skip-level-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import { useAsyncAction } from "src/composables/useAsyncAction";
import TableActionButtons from "src/components/tables/TableActionButtons.vue";
import TableTruncatedCell from "src/components/tables/TableTruncatedCell.vue";
import { useAssessmentCampaignDashboard } from "src/composables/useAssessmentCampaignDashboard";

const skipLevelStore = useSkipLevelStore();
const link = redirect();
const { notifySuccess } = useAsyncAction();
const {
  confirmAction,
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
  fetchList: skipLevelStore.getAllSkipLevel,
  printOverallAssessment: skipLevelStore.printOverallAssessment,
  postAssessment: skipLevelStore.postAssessment,
  buildPrintFileName: (id) => `skip-level-overall-${id}`,
  onOpenEvaluators: (row) => link.evaluators_page(row.id),
  extraConfirmActions: {
    extract_excel: {
      title: "Extract Excel Results?",
      icon: "publish",
      errorMessage: "An Error Occured",
      action: async (selectedYear) => {
        const response = await skipLevelStore.extractExcel(selectedYear);
        notifySuccess("Downloading excel file now...");
        exportDataToCSV(response, `SKIP_LEVEL_RESULTS_${selectedYear}`);
      },
    },
  },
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
        <SkipLevelTableToolbar
          :filter="filter"
          :tab="tab"
          :year="year"
          @add="link.add_page()"
          @extract-excel="confirmAction(year, 'extract_excel')"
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
