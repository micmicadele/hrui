<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useTrainingAndEvalStore } from "src/stores/Tasks/TrainingAndEvaluation/training-and-eval-store";
import { useRouter } from "vue-router";
import TrainingAndEvalForm from "./TrainingAndEvalForm.vue";

const link = redirect();
const trainingAndEvalStore = useTrainingAndEvalStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");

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
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Training?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-training-and-evaluation-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;

  if (data.event_name == "") {
    $q.notify({
      type: "negative",
      message: `Event Name is required.`,
    });

    return;
  }

  if (data.event_date_time == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate date and time of event.`,
    });

    return;
  }

  if (data.type_of_event == 1) {
    data.location = "Zoom";
  }

  const formData = {
    ...data,
  };

  try {
    const response = await trainingAndEvalStore.saveTraining(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    redirectToParent();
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
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
