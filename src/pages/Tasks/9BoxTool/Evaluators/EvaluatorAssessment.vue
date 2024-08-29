<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import AssessmentForm from "src/pages/Tasks/9BoxTool/Evaluators/AssessmentForm.vue";
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { use9BoxToolstore } from "src/stores/Tasks/9BoxTool/9-box-tool-store";
import { redirect } from "../constants/route-names";

const boxToolStore = use9BoxToolstore();
const isSubmitting = ref(false);
const router = useRouter();
const link = redirect();
const headid = router.currentRoute.value.params.headid;
const empid = router.currentRoute.value.params.empid;
const UserID = SessionStorage.getItem("auth-store");

const initialValue = {
  box_tool_head_id: headid,
  evaluator: "",
  evaluee_name: "",
  evaluee_id: "",
  empid: empid,
  current_user: UserID,
  year: "",
  period: "",
  G1Q1: "0",
  G1Q2: "0",
  G1Q3: "0",
  G1Q3P2: "",
  G1Q4: "0",
  G1Q5: "0",
  G1Q6: "0",
  G1Q6P2: "",
  G1Q7: "0",
  G1Q8: "0",
  G1Q8P2: "",
  G1Q9: "0",
  G1Q10: "0",
  G2Q1: "0",
  G2Q2: "0",
  G2Q3: "0",
  G2Q4: "0",
  G2Q5: "0",
  G2Q6: "0",
  G2Q7: "0",
  G2Q8: "0",
  G2Q9: "0",
  G2Q10: "0",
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
    const response = await boxToolStore.getAssessmentDetails(headid, empid);

    const { data } = response;

    if (data) {
      const {
        evaluee_name,
        evaluator,
        evaluee_id,
        year,
        period,
        G1Q1,
        G1Q2,
        G1Q3,
        G1Q3P2,
        G1Q4,
        G1Q5,
        G1Q6,
        G1Q6P2,
        G1Q7,
        G1Q8,
        G1Q8P2,
        G1Q9,
        G1Q10,
        //g2
        G2Q1,
        G2Q2,
        G2Q3,
        G2Q4,
        G2Q5,
        G2Q6,
        G2Q7,
        G2Q8,
        G2Q9,
        G2Q10,
      } = data;

      details.evaluee_id = evaluee_id;
      details.year = year;
      details.period = period;
      details.evaluee_name = evaluee_name.trim();
      details.evaluator = evaluator.trim();
      details.G1Q1 = G1Q1;
      details.G1Q2 = G1Q2;
      details.G1Q3 = G1Q3;
      details.G1Q3P2 = G1Q3P2;
      details.G1Q4 = G1Q4;
      details.G1Q5 = G1Q5;
      details.G1Q6 = G1Q6;
      details.G1Q6P2 = G1Q6P2;
      details.G1Q7 = G1Q7;
      details.G1Q8P2 = G1Q8P2;
      details.G1Q9 = G1Q9;
      details.G1Q10 = G1Q10;
      details.G2Q1 = G2Q1;
      details.G2Q2 = G2Q2;
      details.G2Q3 = G2Q3;
      details.G2Q4 = G2Q4;
      details.G2Q5 = G2Q5;
      details.G2Q6 = G2Q6;
      details.G2Q7 = G2Q7;
      details.G2Q8 = G2Q8;
      details.G2Q9 = G2Q9;
      details.G2Q10 = G2Q10;
    }
  } catch (error) {
    console.log(error);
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
    const response = await boxToolStore.updateAssessment(formData, headid);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.evaluators_page(details.box_tool_head_id, details.evaluee_id);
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
