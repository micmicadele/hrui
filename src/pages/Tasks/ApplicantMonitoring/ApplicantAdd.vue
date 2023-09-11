<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useApplicantStore } from "src/stores/Tasks/ApplicantMonitoring/applicant-store";
import { useRouter } from "vue-router";
import ApplicantForm from "./ApplicantForm.vue";

const link = redirect();
const applicantStore = useApplicantStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const mrfID = router.currentRoute.value.params.mrfid;

let initialValue = {
  mrfID: mrfID,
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
  modifiedBy: emp_id,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Add Applicant?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = (mrfID) => {
  router.push({
    name: "hr-route-applicant-monitoring-dashboard",
    params: { mrfid: mrfID },
  });
};

const storeData = async () => {
  isSubmitting.value = true;

  if (data.hrInterview) {
    applicationStatus = "HR Interview " + data.hrInterview;
  }
  if (data.deptHeadInterview) {
    data.applicationStatus = "Dept Head Interview " + data.deptHeadInterview;
  }
  if (data.presidentApprovalDate) {
    data.applicationStatus = "Approved By President/COO";
  }
  if (data.BIreport) {
    data.applicationStatus = "Investigation " + data.BIreport;
  }
  if (data.preEmpStatus) {
    data.applicationStatus = e.preEmpStatus;
  }
  if (data.targetHiringdate) {
    data.applicationStatus =
      "Target Hiring Date was set to " + data.targetHiringdate;
  }
  if (data.dateHired) {
    data.applicationStatus = "Hired";
  }

  const formData = {
    ...data,
  };

  try {
    const response = await applicantStore.saveApplicant(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    redirectToParent(mrfID);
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
        @click="link.dashboard_page(mrfID)"
      />
      <PageTitle />
    </div>
    <ApplicantForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
