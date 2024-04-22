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
  event_name: "",
  event_date_time: "",
  location: "",
  q1: 0,
  q2: 0,
  q3: 0,
  q4: 0,
  q5p1: 0,
  q5p2: 0,
  q5p3: 0,
  q5p4: 0,
  q5p5: 0,
  q5p6: 0,
  q6: "",
  q7: "",
  status: 1,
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

const redirectToParent = () => {
  router.push({ name: "hr-home-index" });
};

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
    }
  } catch (error) {
    redirectToParent();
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

    redirectToParent();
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
