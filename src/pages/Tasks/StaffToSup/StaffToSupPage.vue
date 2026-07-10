<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/SkipLevel/components/ChipStatus.vue";
import StaffToSupTableToolbar from "./components/StaffToSupTableToolbar.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useStaffToSupStore } from "src/stores/Tasks/StaffToSup/staff-to-sup-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import TableActionButtons from "src/components/tables/TableActionButtons.vue";
import TableTruncatedCell from "src/components/tables/TableTruncatedCell.vue";
import { useAssessmentCampaignDashboard } from "src/composables/useAssessmentCampaignDashboard";

const staffToSupStore = useStaffToSupStore();
const link = redirect();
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
  fetchList: staffToSupStore.getAllStaffToSup,
  printOverallAssessment: staffToSupStore.printOverallAssessment,
  postAssessment: staffToSupStore.postAssessment,
  buildPrintFileName: () => "staff-to-supervisor-overall",
  onOpenEvaluators: (row) => link.evaluators_page(row.id),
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
        <StaffToSupTableToolbar
          :filter="filter"
          :tab="tab"
          :year="year"
          @add="link.add_page()"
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
