<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/TrainingAndEvaluation/components/ChipStatus.vue";
import ChipType from "src/pages/Tasks/TrainingAndEvaluation/components/ChipType.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useTrainingAndEvalStore } from "src/stores/Tasks/TrainingAndEvaluation/training-and-eval-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import AffectedDialog from "src/components/CustomDialogs/AffectedDialog.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const trainingAndEvalStore = useTrainingAndEvalStore();
const link = redirect();
const row_id = ref("");
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);
const year = ref(new Date().getFullYear());

const getDetails = async (yr) => {
  return await trainingAndEvalStore.getAllTrainings(yr);
};


const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await trainingAndEvalStore.printOverallAssessment(
      row_id.value
    );

    exportDataToCSV(
      response.data.body,
      `${response.data['head'].event_name}-${response.data['head'].speaker}`
    );

    // const { responseURL } = response?.request;

    // // forms
    // window.open(
    //   responseURL,
    //   "overall_assessment_" + row_id.value,
    //   "status=1,toolbar=1,menubar=1"
    // );
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `Printing has Failed`,
    });
  }
  isLoading.value = false;
};

const forcePosting = async () => {
  isLoading.value = true;

  try {
    const response = await trainingAndEvalStore.forcePostingOfTraining(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    const index = rows.value.findIndex((data) => data.event_id == row_id.value);

    rows.value[index]["status"] = 1;

    dump_val.value = await rows.value;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
};

const affected_dialog = reactive({
  show: false,
  affected: [],
  action: forcePosting,
  icon: "question_mark",
  title: "The following employees have not yet answered the evaluation.",
  label: "Post",
});

const postTraining = async () => {
  isLoading.value = true;

  try {
    const response = await trainingAndEvalStore.postTraining(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    const index = rows.value.findIndex((data) => data.event_id == row_id.value);

    rows.value[index]["status"] = 1;

    dump_val.value = await rows.value;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
    //show dialog
    if (error.response.data?.affected) {
      if (error.response.data?.affected.length > 0) {
        affected_dialog.affected = error.response.data?.affected;
        affected_dialog.event_id = row_id.value;
        affected_dialog.show = true;
      }
    }

  }
  isLoading.value = false;
};

const deleteTraining = async () => {
  isLoading.value = true;

  try {
    const response = await trainingAndEvalStore.deleteTraining(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = rows.value.filter((data) => data.event_id !== row_id.value);

    dump_val.value = await rows.value;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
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

const confirmAction = (id, type) => {
  row_id.value = id;

  switch (type) {
    case "printing":
      dialog.title = "You are about to generate an excel file report, are you sure?";
      dialog.action = printAssessment;
      dialog.icon = "list_alt";
      dialog.show = true;
      break;
    case "posting":
      dialog.title = "Are you sure you want to post this training?";
      dialog.action = postTraining;
      dialog.icon = "question_mark";
      dialog.show = true;
      break;
    case "delete":
      dialog.title = "Are you sure you want to delete this training?";
      dialog.action = deleteTraining;
      dialog.icon = "delete";
      dialog.show = true;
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
    <q-table :dense="$q.screen.lt.md" :rows="rows" :columns="columns" row-key="id" :filter="filter" :loading="loading"
      :rows-per-page-options="[10, 20]" no-data-label="No Records Available.">
      <template v-slot:top>
        <q-btn dense flat icon="add" label="New" color="primary" @click="link.add_page()">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Training
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-tabs v-model="tab" narrow-indicator dense align="justify" class="text-secondary">
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Posted" />
        </q-tabs>
        <q-space />
        <q-select borderless dense class="col-2 q-pr-xl" :options="[
          { label: +year - 1, value: +year - 1 },
          { label: +year, value: +year },
          { label: +year + 1, value: +year + 1 },
        ]" label="Filter by Year" v-model="year" option-label="label" option-value="value" emit-value map-options>
          <template v-slot:append>
            <q-icon name="filter_alt" />
          </template>
        </q-select>
        <!-- Search -->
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
      <template v-slot:body-cell-type_of_event="props">
        <q-td :props="props">
          <ChipType :type="+props.row.type_of_event" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>

          <q-btn :disable="props.row.status == 0 ? true : false" dense round flat icon="list_alt" align="center"
            @click="confirmAction(props.row.event_id, 'printing')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.status == 0
                  ? "Feedback Forms not yet posted"
                  : "Generate Excel"
              }}
            </q-tooltip>
          </q-btn>

          <q-btn v-if="props.row.attending_branches.length > 0" dense round flat icon="group" align="center"
            @click="link.evaluators_page(props.row.event_id)">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Evaluation and Feedback
            </q-tooltip>
          </q-btn>
          <q-btn v-if="
            props.row.status == 0 && props.row.attending_branches.length > 0
          " dense round flat icon="publish" align="center" @click="confirmAction(props.row.event_id, 'posting')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Post Evaluation
            </q-tooltip>
          </q-btn>
          <q-btn v-if="
            props.row.attending_branches.length == 0
          " dense round flat icon="delete" align="center" @click="confirmAction(props.row.event_id, 'delete')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete Training
            </q-tooltip>
          </q-btn>

        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <AffectedDialog :dialog="affected_dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
