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
// import SetAttendees from "./components/SetAttendees.vue";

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

    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      "overall_assessment_" + row_id.value,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Printing has Failed`,
    });
  }
  isLoading.value = false;
};

const postTraining = async () => {
  isLoading.value = true;

  try {
    const response = await trainingAndEvalStore.postTraining(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails(year.value);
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
  switch (type) {
    case "printing":
      dialog.title = "Are you sure you want to print this data?";
      dialog.action = printAssessment;
      dialog.icon = "print";
      dialog.show = true;

      row_id.value = id;
      break;
    case "posting":
      dialog.title = "Are you sure you want to post this training?";
      dialog.action = postTraining;
      dialog.icon = "question_mark";
      dialog.show = true;

      row_id.value = id;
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
        <q-btn
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Training
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Posted" />
        </q-tabs>
        <q-space />
        <q-select
          borderless
          dense
          class="col-2 q-pr-xl"
          :options="[
            { label: +year - 1, value: +year - 1 },
            { label: +year, value: +year },
            { label: +year + 1, value: +year + 1 },
          ]"
          label="Filter by Year"
          v-model="year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        >
          <template v-slot:append>
            <q-icon name="filter_alt" />
          </template>
        </q-select>
        <!-- Search -->
        <q-input
          borderless
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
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
          <q-btn
            v-if="
              props.row.status == 0 && props.row.attending_branches.length > 0
            "
            dense
            round
            flat
            icon="publish"
            align="center"
            @click="confirmAction(props.row.event_id, 'posting')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Post Evaluation
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="props.row.status == 0 ? true : false"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction(props.row.event_id, 'printing')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.status == 0
                  ? "Feedback Forms not yet posted"
                  : "Print Results"
              }}
            </q-tooltip>
          </q-btn>
          <!-- <q-btn
            v-if="
              props.row.attending_branches.length == 0 && props.row.status == 0
            "
            dense
            round
            flat
            icon="person_add"
            align="center"
            @click="confirmAction(props.row, 'attendees')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Add Attendees
            </q-tooltip>
          </q-btn> -->
          <q-btn
            v-if="props.row.attending_branches.length > 0"
            dense
            round
            flat
            icon="group"
            align="center"
            @click="link.evaluators_page(props.row.event_id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Evaluation and Feedback
            </q-tooltip>
          </q-btn>
          <!-- <q-btn
            v-if="
              props.row.attending_branches.length == 0 && props.row.status == 0
            "
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.event_id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Training
            </q-tooltip>
          </q-btn> -->
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
