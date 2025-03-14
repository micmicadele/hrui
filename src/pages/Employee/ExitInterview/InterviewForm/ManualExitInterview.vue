<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { onMounted, reactive, ref, registerRuntimeCompiler } from "vue";
import { useQuasar } from "quasar";
import { useExitInterviewStore } from "src/stores/Employee/ExitInterview/exit-interview-store";
import { useRouter } from "vue-router";
import InterviewForm from "./InterviewForm.vue";
import LanguageDialog from "src/components/CustomDialogs/ExitInterviewLanguageDialog.vue";
import { redirect } from "../constants/route-names";
import LoadingComponent from "src/components/LoadingComponent.vue";

const exitInterviewStore = useExitInterviewStore();
const isSubmitting = ref(false);
const router = useRouter();
const headid = router.currentRoute.value.params.headid;
const empid = router.currentRoute.value.params.empid;
const chosen = ref(false);
const link = redirect();
const initialValue = {
  Fname: "Eternalite",
  entry_position: "",
  entry_salary: "",
  bsamt: "",
  Sex: "",
  Department: "",
  Division: "",
  Wname: "",
  Manager: "",
  Positn: "",
  dHired: "",
  Empid: "",
  Supervisor: "",
  supervisor: "",
  question1: "",
  check1: "",
  check2: "",
  check3: "",
  check4: "",
  check5: "",
  check6: "",
  check7: "",
  check8: "",
  company: "",
  address: "",
  job: "",
  rate: "",
  question3: "",
  question4: "",
  question5: "",
  question6: "",
  radio7: "",
  radio8: "",
  radio9: "",
  question9: "",
  question10: "",
  radio11: "",
  radio12: "",
  radio13: "",
  radio14: "",
  question15: "",
  question16: "",
  radio17: "",
  question18: "",
  radio19: "",
  radio20: "",
  question20: "",
  radio21: "",
  radio22: "",
  question22: "",
  question23: "",
  radio24: "",
  question24: "",
  radio25: "",
  job25: "",
  work25: "",
  skills25: "",
  worker25: "",
  leader25: "",
  super25: "",
  admin25: "",
  question25: "",
  radio26: "",
  radio27: "",
  radio28: "",
  question29: "",
  radio30: "",
  radio31: "",
  radio32: "",
  question32: "",
  question33: "",
  question34: "",
  radio35: "",
  question35: "",
  radio36: "",
  question36: "",
  radio37: "",
  question37: "",
  question38: "",
  question39: "",
  recomended1: "",
  recomended2: "",
  recomended3: "",
  posted: "",
  postdate: "",
  done: "",
  donedate: "",
  interviewdate: "",
  final: "",
  finaldate: "",
  lengthofservice: "",
  forwardto: "",
  separation: "",
  language: "",
  email: "",
  contact_number: "",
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

const chooseLanguage = async (lang) => {
  if (lang == "" || lang == null) {
    link.dashboard_page();
    return;
  }

  if (languageDialog.email == "" || languageDialog.contact_number == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate Email and Contact Number.`,
    });

    return;
  }

  details.email = languageDialog.email;
  details.contact_number = languageDialog.contact_number;
  details.language = lang.toUpperCase();
  languageDialog.show = false;
  chosen.value = true;
};

const languageDialog = reactive({
  show: false,
  action: chooseLanguage,
  icon: "question_mark",
  name: "Eternalite",
  message:
    "resignation, you are required to undergo an exit interview with our HRMD Manager.",
  email: "",
  contact_number: "",
});

const getDetails = async () => {
  isSubmitting.value = true;
  try {
    const response = await exitInterviewStore.getAssessmentDetails(
      headid,
      empid
    );

    const { data } = response;

    if (data) {
      for (const key in data) {
        details[key] = data[key];
      }

      if (data["language"] == "" || data["language"] == null) {
        languageDialog.name = details.Fname?.trim();
        languageDialog.contact_number = data["mobile_from_temp"]
          ? data["mobile_from_temp"]
          : "";
        languageDialog.email = data["email_from_temp"]
          ? data["email_from_temp"]
          : "";
        languageDialog.show = true;
      } else {
        details.language = data["language"];
        languageDialog.contact_number = data["contact_number"];
        languageDialog.email = data["email"];
        chosen.value = true;
      }
    }
  } catch (error) {
    link.dashboard_page();
    isSubmitting.value = false;
    return;
  }
  isSubmitting.value = false;
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
    email: languageDialog.email,
    contact_number: languageDialog.contact_number,
    is_posting: dialog.is_posting,
  };

  try {
    const response = await exitInterviewStore.updateAssessment(
      formData,
      headid
    );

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
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
