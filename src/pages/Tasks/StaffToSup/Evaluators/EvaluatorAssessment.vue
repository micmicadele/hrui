<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import AssessmentForm from "src/pages/Tasks/StaffToSup/Evaluators/AssessmentForm.vue";
import { onMounted, reactive, ref } from "vue";
import { useQuasar } from "quasar";
import { useStaffToSupStore } from "src/stores/Tasks/StaffToSup/staff-to-sup-store";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import LanguageDialog from "src/components/CustomDialogs/StaffToSupervisorLanguageDialog.vue";

const staffToSupStore = useStaffToSupStore();
const isSubmitting = ref(false);
const router = useRouter();
const headid = router.currentRoute.value.params.headid;
const empid = router.currentRoute.value.params.empid;
const chosen = ref(false);

const initialValue = {
  staff_to_sup_head_id: headid,
  evaluator_name: "",
  supervisor_name: "",
  empid: empid,
  year: "",
  period: "",
  G1Q1: "0",
  G1Q2: "0",
  G1Q3: "0",
  G1Q4: "0",
  G1Q5: "0",
  G2Q1: "0",
  G2Q2: "0",
  G2Q3: "0",
  G2Q4: "0",
  G3Q1: "0",
  G3Q2: "0",
  G3Q3: "0",
  G3Q4: "0",
  G3Q5: "0",
  G3Q6: "0",
  G4Q1: "0",
  G4Q2: "0",
  G4Q3: "0",
  G4Q4: "0",
  G5Q1: "0",
  G5Q2: "0",
  G5Q3: "0",
  G5Q4: "0",
  G5Q5: "0",
  G5Q6: "0",
  language: "",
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

const chooseLanguage = async (lang) => {
  if (lang == "" || lang == null) {
    return pushToHome();
  }
  details.language = lang;
  chosen.value = true;
};

const languageDialog = reactive({
  show: false,
  action: chooseLanguage,
  icon: "question_mark",
});

const getDetails = async () => {
  isSubmitting.value = true;
  try {
    const response = await staffToSupStore.getAssessmentDetails(headid, empid);

    const { data } = response;

    if (data) {
      const {
        evaluee_name,
        supervisor_name,
        year,
        period,
        G1Q1,
        G1Q2,
        G1Q3,
        G1Q4,
        G1Q5,
        G2Q1,
        G2Q2,
        G2Q3,
        G2Q4,
        G3Q1,
        G3Q2,
        G3Q3,
        G3Q4,
        G3Q5,
        G3Q6,
        G4Q1,
        G4Q2,
        G4Q3,
        G4Q4,
        G5Q1,
        G5Q2,
        G5Q3,
        G5Q4,
        G5Q5,
        G5Q6,
        language,
      } = data;

      details.year = year;
      details.period = period;
      details.evaluator_name = evaluee_name.trim();
      details.supervisor_name = supervisor_name.trim();
      details.G1Q1 = +G1Q1;
      details.G1Q2 = +G1Q2;
      details.G1Q3 = +G1Q3;
      details.G1Q4 = +G1Q4;
      details.G1Q5 = +G1Q5;

      details.G2Q1 = +G2Q1;
      details.G2Q2 = +G2Q2;
      details.G2Q3 = +G2Q3;
      details.G2Q4 = +G2Q4;

      details.G3Q1 = +G3Q1;
      details.G3Q2 = +G3Q2;
      details.G3Q3 = +G3Q3;
      details.G3Q4 = +G3Q4;
      details.G3Q5 = +G3Q5;
      details.G3Q6 = +G3Q6;

      details.G4Q1 = +G4Q1;
      details.G4Q2 = +G4Q2;
      details.G4Q3 = +G4Q3;
      details.G4Q4 = +G4Q4;

      details.G5Q1 = +G5Q1;
      details.G5Q2 = +G5Q2;
      details.G5Q3 = +G5Q3;
      details.G5Q4 = +G5Q4;
      details.G5Q5 = +G5Q5;
      details.G5Q6 = +G5Q6;

      if (language == null || language == "") {
        languageDialog.name = evaluee_name?.trim();
        languageDialog.show = true;
      } else {
        details.language = language;
        chosen.value = true;
      }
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
    const response = await staffToSupStore.updateAssessment(formData, headid);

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
      v-if="chosen == true"
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />

    <LanguageDialog :dialog="languageDialog" />
  </PageWrapper>
</template>
