<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";
import { useRouter } from "vue-router";
import MRFForm from "./MRFForm.vue";

const link = redirect();
const mrfStore = useMRFStore();
const isSubmitting = ref(false);
const router = useRouter();
const name = SessionStorage.getItem("user_name");
const mrfID = router.currentRoute.value.params.mrfid;

let initialValue = {
  mrfID: "",
  firstName: "",
  middleName: "",
  lastName: "",
  statusOfEmployment: "",
  hrInterview: "",
  deptHeadInterview: "",
  deptHeadInterviewDate: "",
  interviewDate: "",
  presidentApprovalDate: "",
  preEmpDate: "",
  preEmpStatus: "",
  BIreport: "",
  targetHiringdate: "",
  dateHired: "",
  applicationStatus: "",
  modifiedBy: "",
  modifiedDate: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New MRF?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-manpower-request-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;

  if (data.hrInterview) {
    applicationStatus = "HR Interview " + data.hrInterview;
  }
  if (data.deptHeadInterview) {
    applicationStatus = "Dept Head Interview " + data.deptHeadInterview;
  }
  if (data.presidentApprovalDate) {
    applicationStatus = "Approved By President/COO";
  }
  if (data.BIreport) {
    applicationStatus = "Investigation " + data.BIreport;
  }
  if (data.preEmpStatus) {
    applicationStatus = e.preEmpStatus;
  }
  if (data.targetHiringdate) {
    applicationStatus =
      "Target Hiring Date was set to " + data.targetHiringdate.$d;
  }
  if (data.dateHired) {
    applicationStatus = "Hired";
  }

  const salary = data.salaryRange.split("-");
  const ageRange = data.age.split("-");

  const formData = {
    levelID: data.levelOfEmployement,
    salary1: salary[0],
    salary2: salary[1],
    age1: ageRange[0],
    age2: ageRange[1],
    ...data,
  };

  console.log(formData);
  return;
  try {
    const response = await mrfStore.saveMRF(formData);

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
    <MRFForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
