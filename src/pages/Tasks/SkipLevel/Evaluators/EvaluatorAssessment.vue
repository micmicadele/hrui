<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import AssessmentForm from "src/pages/Tasks/SkipLevel/Evaluators/AssessmentForm.vue";
import { onMounted, reactive, ref } from "vue";
import { useQuasar } from "quasar";
import { useSkipLevelStore } from "src/stores/Tasks/SkipLevel/skip-level-store";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";

const skipLevelStore = useSkipLevelStore();
const isSubmitting = ref(false);
const router = useRouter();
const headid = router.currentRoute.value.params.headid;
const empid = router.currentRoute.value.params.empid;

const initialValue = {
  skip_level_head_id: headid,
  evaluator_name: "",
  manager_name: "",
  empid: empid,
  year: "",
  period: "",
  G1Q1: "",
  G1Q1Comment: "",
  G1Q2: "",
  G1Q2Comment: "",
  G1Q3: "",
  G1Q3Comment: "",
  G1Q4: "",
  G1Q4Comment: "",
  G1Q5: "",
  G1Q5Comment: "",
  G1Q6: "",
  G1Q6Comment: "",

  G2Q1: "",
  G2Q1Comment: "",
  G2Q2: "",
  G2Q2Comment: "",
  G2Q3: "",
  G2Q3Comment: "",
  G2Q4: "",
  G2Q4Comment: "",
  G2Q5: "",
  G2Q5Comment: "",

  G3Q1: "",
  G3Q1Comment: "",
  G3Q2: "",
  G3Q2Comment: "",
  G3Q3: "",
  G3Q3Comment: "",
  G3Q4: "",
  G3Q4Comment: "",
  G3Q5: "",
  G3Q5Comment: "",
};

const pushToHome = () => {
  router.push({ name: "hr-home-index" });
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Assessment?",
  label: "Save",
  posting_label: "Post",
  posting_title: "Post Assessment?",
  posting_icon: "publish",
  is_posting: false,
});

const details = reactive(initialValue);
const $q = useQuasar();

const getDetails = async () => {
  isSubmitting.value = true;
  try {
    const response = await skipLevelStore.getAssessmentDetails(headid, empid);

    const { data } = response;

    if (data) {
      const {
        evaluee_name,
        manager_name,
        year,
        period,
        G1Q1,
        G1Q2,
        G1Q3,
        G1Q4,
        G1Q5,
        G1Q6,
        G2Q1,
        G2Q2,
        G2Q3,
        G2Q4,
        G2Q5,
        G3Q1,
        G3Q2,
        G3Q3,
        G3Q4,
        G3Q5,
        G1Q1Comment,
        G1Q2Comment,
        G1Q3Comment,
        G1Q4Comment,
        G1Q5Comment,
        G1Q6Comment,
        G2Q1Comment,
        G2Q2Comment,
        G2Q3Comment,
        G2Q4Comment,
        G2Q5Comment,
        G3Q1Comment,
        G3Q2Comment,
        G3Q3Comment,
        G3Q4Comment,
        G3Q5Comment,
      } = data;

      details.year = year;
      details.period = period;
      details.evaluator_name = evaluee_name.trim();
      details.manager_name = manager_name.trim();
      details.G1Q1 = G1Q1;
      details.G1Q1Comment = G1Q1Comment;

      details.G1Q2 = G1Q2;
      details.G1Q2Comment = G1Q2Comment;

      details.G1Q3 = G1Q3;
      details.G1Q3Comment = G1Q3Comment;

      details.G1Q4 = G1Q4;
      details.G1Q4Comment = G1Q4Comment;

      details.G1Q5 = G1Q5;
      details.G1Q5Comment = G1Q5Comment;

      details.G1Q6 = G1Q6;
      details.G1Q6Comment = G1Q6Comment;

      details.G2Q1 = G2Q1;
      details.G2Q1Comment = G2Q1Comment;

      details.G2Q2 = G2Q2;
      details.G2Q2Comment = G2Q2Comment;

      details.G2Q3 = G2Q3;
      details.G2Q3Comment = G2Q3Comment;

      details.G2Q4 = G2Q4;
      details.G2Q4Comment = G2Q4Comment;

      details.G2Q5 = G2Q5;
      details.G2Q5Comment = G2Q5Comment;

      details.G3Q1 = G3Q1;
      details.G3Q1Comment = G3Q1Comment;

      details.G3Q2 = G3Q2;
      details.G3Q2Comment = G3Q2Comment;

      details.G3Q3 = G3Q3;
      details.G3Q3Comment = G3Q3Comment;

      details.G3Q4 = G3Q4;
      details.G3Q4Comment = G3Q4Comment;

      details.G3Q5 = G3Q5;
      details.G3Q5Comment = G3Q5Comment;
    }
  } catch (error) {
    pushToHome();
    isSubmitting.value = false;
    return;
  }
  isSubmitting.value = false;
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
    is_posting: dialog.is_posting,
  };

  try {
    const response = await skipLevelStore.updateAssessment(formData, headid);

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
