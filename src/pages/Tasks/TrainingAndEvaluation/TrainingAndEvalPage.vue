<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/TrainingAndEvaluation/components/ChipStatus.vue";
import ChipType from "src/pages/Tasks/TrainingAndEvaluation/components/ChipType.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useTrainingAndEvalStore } from "src/stores/Tasks/TrainingAndEvaluation/training-and-eval-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import AffectedDialog from "src/components/CustomDialogs/AffectedDialog.vue";
import StatusYearTableToolbar from "src/components/tables/StatusYearTableToolbar.vue";
import TableActionButtons from "src/components/tables/TableActionButtons.vue";
import { useEvaluationCampaignDashboard } from "src/composables/useEvaluationCampaignDashboard";

const trainingAndEvalStore = useTrainingAndEvalStore();
const link = redirect();
const {
  affectedDialog,
  dialog,
  filter,
  getRowActions,
  handleTableAction,
  isLoading,
  loading,
  rows,
  tab,
  year,
} = useEvaluationCampaignDashboard({
  fetchList: trainingAndEvalStore.getAllTrainings,
  printOverallAssessment: trainingAndEvalStore.printOverallAssessment,
  postItem: trainingAndEvalStore.postTraining,
  forcePostItem: trainingAndEvalStore.forcePostingOfTraining,
  deleteItem: trainingAndEvalStore.deleteTraining,
  buildCsvName: (response) =>
    `${response.data.head.event_name}-${response.data.head.speaker}`,
  entityLabel: "training",
  deleteLabel: "Delete Training",
  onOpenEvaluators: link.evaluators_page,
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table :dense="$q.screen.lt.md" :rows="rows" :columns="columns" row-key="id" :filter="filter" :loading="loading"
      :rows-per-page-options="[10, 20]" no-data-label="No Records Available.">
      <template v-slot:top>
        <StatusYearTableToolbar
          add-label="New"
          add-tooltip="New Training"
          :filter="filter"
          :tab="tab"
          :year="year"
          @add="link.add_page()"
          @update:filter="filter = $event"
          @update:tab="tab = $event"
          @update:year="year = $event"
        />
      </template>
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>
      <template v-slot:body-cell-type_of_event="props">
        <q-td :props="props">
          <ChipType :type="+props.row.type_of_event" />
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
    <AffectedDialog :dialog="affectedDialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
