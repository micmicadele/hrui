<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useTrainingAndEvalStore } from "src/stores/Tasks/TrainingAndEvaluation/training-and-eval-store";
import { useRoute } from "vue-router";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import SetAttendees from "../components/SetAttendees.vue";
import StatusBranchTableToolbar from "src/components/tables/StatusBranchTableToolbar.vue";
import TableActionButtons from "src/components/tables/TableActionButtons.vue";
import { useCampaignEvaluatorPage } from "src/composables/useCampaignEvaluatorPage";

const $q = useQuasar();
const trainingAndEvalStore = useTrainingAndEvalStore();
const link = redirect();
const route = useRoute();
const eventId = route.params.eventid;

const {
  attendeeDialog,
  branchCode,
  branchOptions,
  confirmAction,
  data,
  dialog,
  filter,
  initialize,
  isLoading,
  loading,
  rows,
  tab,
} = useCampaignEvaluatorPage({
  eventId,
  userId: SessionStorage.getItem("auth-store"),
  fetchDetails: trainingAndEvalStore.getDetails,
  fetchBranches: trainingAndEvalStore.getBranches,
  fetchEvaluators: trainingAndEvalStore.getEvaluators,
  addAttendees: trainingAndEvalStore.addAttendeesToTraining,
  removeAttendee: trainingAndEvalStore.removeAttendeeFromTraining,
  printAssessment: trainingAndEvalStore.printAssessment,
});

const getRowActions = (row) => [
  {
    key: "print",
    icon: "print",
    disable: row.status == 0,
    tooltip: row.status == 0 ? "Assessment not yet posted" : "Print Assessment",
  },
  {
    key: "delete",
    icon: "delete",
    tooltip: "Remove Attendee",
  },
];

onMounted(initialize);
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
        @click="link.dashboard_page"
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
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <StatusBranchTableToolbar
          :filter="filter"
          :tab="tab"
          :branch-code="branchCode"
          :branch-options="branchOptions"
          @add="confirmAction(null, 'add')"
          @update:filter="filter = $event"
          @update:tab="tab = $event"
          @update:branch-code="branchCode = $event"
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
            @action="confirmAction(props.row.id, $event)"
          />
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <SetAttendees :dialog="attendeeDialog" :data="data" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
