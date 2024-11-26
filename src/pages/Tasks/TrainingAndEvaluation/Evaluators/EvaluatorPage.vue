<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useTrainingAndEvalStore } from "src/stores/Tasks/TrainingAndEvaluation/training-and-eval-store";
import { useRouter } from "vue-router";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const trainingAndEvalStore = useTrainingAndEvalStore();
const link = redirect();
const router = useRouter();
const row_id = ref("");
const isLoading = ref(false);
const event_id = router.currentRoute.value.params.eventid;
const tab = ref("");
const branch_code = ref("");
const dump_val = ref([]);

const selectProps = reactive({
  division: [],
  options: [],
});

const getBranches = async () => {
  const response = await trainingAndEvalStore.getBranches(event_id);

  selectProps.division = response;
  selectProps.options = response;
};

const getDetails = async (eventid, brcode) => {
  return await trainingAndEvalStore.getEvaluators(eventid, brcode);
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await trainingAndEvalStore.printAssessment(row_id.value);
    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "individual_printing_result_" + row_id.value,
        "print-eval-training-individual"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Printing has failed!`,
    });
  }
  isLoading.value = false;
};

const removeAttendee = async () => {
  isLoading.value = true;

  try {
    const response = await trainingAndEvalStore.removeAttendeeFromTraining(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Printing has failed!`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "Confirm",
});

const confirmAction = (id, type) => {

  row_id.value = id;
  dialog.icon = type;
  switch (type) {
    case 'print':
      dialog.action = printAssessment;
      dialog.title = 'Print Feedback Form?';

      break;
    case 'delete':
      dialog.action = removeAttendee;
      dialog.title = 'Remove this attendee?';

      break;
  }

  dialog.show = true;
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
  () => branch_code.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      loading.value = true;
      rows.value = await getDetails(event_id, newVal);
      dump_val.value = await rows.value;

      loading.value = false;
    }
  }
);

onMounted(async () => {
  await getBranches();
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn dense flat round color="primary" icon="arrow_back" class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page" />
      <PageTitle />
    </div>
    <q-table :dense="$q.screen.lt.md" :rows="rows" :columns="columns" row-key="id" :filter="filter" :loading="loading"
      :rows-per-page-options="[10, 20, 30, 40, 50]" no-data-label="No Records Available.">
      <template v-slot:top>
        <q-select borderless dense class="col-3 q-pr-xl" :options="selectProps.options" label="Filter by Branch"
          v-model="branch_code" option-label="BrLoc" option-value="BrCode" emit-value map-options>
          <template v-slot:prepend>
            <q-icon name="filter_alt" />
          </template>
        </q-select>
        <q-space />
        <q-tabs v-model="tab" narrow-indicator dense align="justify" class="text-secondary">
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Posted" />
        </q-tabs>
        <q-space />

        <q-input borderless dense debounce="300" v-model="filter" placeholder="Search">
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn :disable="props.row.status == 0 ? true : false" dense round flat icon="print" align="center"
            @click="confirmAction(props.row.id, 'print')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.status == 0
                  ? "Assessment not yet posted"
                  : "Print Assessment"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn dense round flat icon="delete" align="center" @click="confirmAction(props.row.id, 'delete')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Remove Attendee
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
