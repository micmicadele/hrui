<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useTrainingAndEvalStore } from "src/stores/Tasks/TrainingAndEvaluation/training-and-eval-store";
import { useRouter } from "vue-router";
import TrainingAndEvalForm from "./TrainingAndEvalForm.vue";

const link = redirect();
const trainingAndEvalStore = useTrainingAndEvalStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");
const event_id = router.currentRoute.value.params.eventid;

const initialValue = {
  event_name: "",
  event_date_time: "",
  speaker: "",
  speaker_designation: "",
  type_of_event: 1,
  location: "",
  meeting_id: null,
  meeting_password: null,
  status: 0,
  UserID: empid,
  event_id: event_id,
};

const bond_data = reactive({
  Remarks: "",
  StartBond: "",
  EndBond: "",
  Reportdate: "",
  Amount: 0,
  copy: "201 File/",
});

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Training?",
  label: "Save",
});

const details = reactive(initialValue);
const $q = useQuasar();

const getDetails = async () => {
  isSubmitting.value = true;
  const response = await trainingAndEvalStore.getDetails(event_id);

  const { data } = response;

  if (data) {
    for (let key in data) {
      if (key == "type_of_event") {
        details[key] = +data[key];
      } else {
        details[key] = data[key];
      }
    }
  }

  isSubmitting.value = false;
};

onMounted(async () => {
  await getDetails();
});

const storeData = async () => {
  isSubmitting.value = true;

  if (details.event_name == "") {
    $q.notify({
      type: "negative",
      message: `Event Name is required.`,
    });

    return;
  }

  if (details.event_date_time == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate date and time of event.`,
    });

    return;
  }

  if (details.type_of_event == 1) {
    details.location = "Zoom";
  }

  const formData = {
    ...details,
  };

  try {
    const response = await trainingAndEvalStore.saveTraining(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
};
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
    <TrainingAndEvalForm
      :data="details"
      :bond_data="bond_data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
