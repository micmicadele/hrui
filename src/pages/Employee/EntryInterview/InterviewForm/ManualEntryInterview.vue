<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { onMounted, reactive, ref, registerRuntimeCompiler } from "vue";
import { useQuasar } from "quasar";
import { useEntryInterviewStore } from "src/stores/Employee/EntryInterview/entry-interview-store";
import { useRouter } from "vue-router";
import InterviewForm from "./InterviewForm.vue";
import LanguageDialog from "src/components/LanguageDialog.vue";
import { redirect } from "../constants/route-names";

const entryInterviewStore = useEntryInterviewStore();
const isSubmitting = ref(false);
const router = useRouter();
const headid = router.currentRoute.value.params.headid;
const empid = router.currentRoute.value.params.empid;
const chosen = ref(false);
const link = redirect();
const initialValue = {
  entry_interview_head_id: headid,
  empid: empid,
  Wname: "",
  Division: "",
  Positn: "",
  Department: "",
  dHired: "",
  Supervisor: "",
  Manager: "",
  Q1: "",
  G2: "",
  Q3: "",
  Q4: "",
  Q5: "",
  Q6: "",
  Q7: "",
  Q8: "",
  Q9: "",
  Q10: "",
  language: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Interview?",
  label: "Save",
  posting_label: "Post",
  posting_title: "Post Interview?",
  posting_icon: "publish",
  is_posting: false,
});

const details = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-entry-interview-dashboard" });
};

const chooseLanguage = async (lang) => {
  if (lang == "" || lang == null) {
    return redirectToParent();
  }
  details.language = lang;
  chosen.value = true;
};
const languageDialog = reactive({
  show: false,
  action: chooseLanguage,
  icon: "question_mark",
  name: "Eternalites",
});

const getDetails = async () => {
  isSubmitting.value = true;
  try {
    const response = await entryInterviewStore.getAssessmentDetails(
      headid,
      empid
    );

    const { data } = response;
    console.log(data);
    if (data) {
      const {
        Fname,
        Wname,
        Division,
        Positn,
        Department,
        dHired,
        Supervisor,
        Manager,
        language,
        Q1,
        Q2,
        Q3,
        Q4,
        Q5,
        Q6,
        Q7,
        Q8,
        Q9,
        Q10,
      } = data;
      details.Wname = Wname;
      details.Division = Division;
      details.Positn = Positn;
      details.Department = Department;
      details.dHired = dHired;
      details.Supervisor = Supervisor;
      details.Manager = Manager;
      details.Q1 = Q1;
      details.Q2 = Q2;
      details.Q3 = Q3;
      details.Q4 = Q4;
      details.Q5 = Q5;
      details.Q6 = Q6;
      details.Q7 = Q7;
      details.Q8 = Q8;
      details.Q9 = Q9;
      details.Q10 = Q10;

      if (language == null) {
        languageDialog.name = details.Fname?.trim();
        languageDialog.show = true;
      } else {
        details.language = language;
        chosen.value = true;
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

  const formData = {
    ...details,
    is_posting: dialog.is_posting,
  };

  try {
    const response = await entryInterviewStore.updateAssessment(
      formData,
      headid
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
  await getDetails();
});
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
    <InterviewForm
      v-if="chosen == true"
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LanguageDialog :dialog="languageDialog" />
    <q-inner-loading
      :showing="isSubmitting"
      label="Please wait..."
      label-class="secondary"
      label-style="font-size: 1.1em"
    >
      <q-spinner-cube size="150px" color="indigo-14" />
    </q-inner-loading>
  </PageWrapper>
</template>
