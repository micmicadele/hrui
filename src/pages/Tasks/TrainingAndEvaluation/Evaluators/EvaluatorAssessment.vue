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
  question: [],
  location: "",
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

      // Convert data.question to array if it's an object
      let all = Array.isArray(data.question)
        ? data.question
        : Object.values(data.question);

      let main = all
        .filter((item) => item.category === 1 || item.category === 2)
        .map((item) => ({ ...item, qType: item.category }));

      details.question = main;

      details.question.forEach((main) => {
        all.forEach((sub) => {
          if (
            sub.category == 3 &&
            sub.categoryReference == main.question_body_id
          ) {
            main.sub_questions = main.sub_questions || [];
            main.sub_questions.push(sub);
          }
        });
      });
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
    pushToHome();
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
