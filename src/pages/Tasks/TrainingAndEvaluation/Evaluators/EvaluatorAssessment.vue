<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import AssessmentForm from "src/pages/Tasks/TrainingAndEvaluation/Evaluators/AssessmentForm.vue";
import { onMounted, reactive, ref } from "vue";
import { useQuasar } from "quasar";
import { useTrainingAndEvalStore } from "src/stores/Tasks/TrainingAndEvaluation/training-and-eval-store";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";

const trainingAndEvalStore = useTrainingAndEvalStore();
const isSubmitting = ref(false);
const router = useRouter();
const event_id = router.currentRoute.value.params.eventid;
const empid = router.currentRoute.value.params.empid;

const initialValue = {
  event_id: event_id,
  empid: empid,
  Wname: "",
  Division: "",
  event_name: "",
  event_date_time: "",
  location: "",
  g1q1: 0,
  g1q2: 0,
  g1q3: 0,
  g2q1: 0,
  g2q2: 0,
  g2q3: 0,
  g3q1: 0,
  g3q2: 0,
  g3q3: 0,
  g4q1: 0,
  g4q2: 0,
  g4q3: 0,
  g4q4: 0,
  g5q1: 0,
  g5q2: 0,
  comments: "",
  status: 1,
};

const pushToHome = () => {
  router.push({ name: "hr-home-index" });
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Feedback Form?",
  label: "Save",
});

const details = reactive(initialValue);
const $q = useQuasar();

const getDetails = async () => {
  isSubmitting.value = true;
  try {
    const response = await trainingAndEvalStore.getAssessmentDetails(
      event_id,
      empid
    );

    const { data } = response;

    if (data) {
      for (let key in data) {
        details[key] = data[key];
      }
      details.g1q1 = +data["g1q1"];
      details.g1q2 = +data["g1q2"];
      details.g1q3 = +data["g1q3"];
      details.g2q1 = +data["g2q1"];
      details.g2q2 = +data["g2q2"];
      details.g2q3 = +data["g2q3"];
      details.g3q1 = +data["g3q1"];
      details.g3q2 = +data["g3q2"];
      details.g3q3 = +data["g3q3"];
      details.g4q1 = +data["g4q1"];
      details.g4q2 = +data["g4q2"];
      details.g4q3 = +data["g4q3"];
      details.g4q4 = +data["g4q4"];
      details.g5q1 = +data["g5q1"];
      details.g5q2 = +data["g5q2"];
    }
  } catch (error) {
    console.log(error);
    //pushToHome();
    isSubmitting.value = false;
    return;
  }
  isSubmitting.value = false;
};

const storeData = async () => {
  isSubmitting.value = true;

  details.status = 1;

  const formData = {
    ...details,
  };

  try {
    const response = await trainingAndEvalStore.updateAssessment(
      formData,
      event_id
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    pushToHome();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
};

onMounted(async () => {
  await sessionStorage.setItem("hr_emp_id", empid);
  await getDetails();
});
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <PageTitle />
    </div>
    <AssessmentForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
