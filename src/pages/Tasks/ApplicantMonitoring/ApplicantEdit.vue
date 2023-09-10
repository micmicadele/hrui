<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import MRFForm from "./MRFForm.vue";
import { useApplicantStore } from "src/stores/Tasks/ApplicantMonitoring/applicant-store";

const link = redirect();

let initialValue = {
  id: "",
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
  icon: "update",
  title: "Update MRF Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const id = ref("");
const applicantStore = useApplicantStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const applicantID = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await applicantStore.getApplicantDetails(applicantID);
  const { data } = response.data;

  if (data) {
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const redirectToParent = () => {
  router.push({ name: "hr-route-manpower-request-dashboard" });
};

const update = async () => {
  isSubmitting.value = true;
  const formData = {
    ...details,
  };

  if (details.hrInterview) {
    applicationStatus = "HR Interview " + details.hrInterview;
  }
  if (details.deptHeadInterview) {
    applicationStatus = "Dept Head Interview " + details.deptHeadInterview;
  }
  if (details.presidentApprovalDate) {
    applicationStatus = "Approved By President/COO";
  }
  if (details.BIreport) {
    applicationStatus = "Investigation " + details.BIreport;
  }
  if (details.preEmpStatus) {
    applicationStatus = e.preEmpStatus;
  }
  if (details.targetHiringdate) {
    applicationStatus =
      "Target Hiring Date was set to " + details.targetHiringdate.$d;
  }
  if (details.dateHired) {
    applicationStatus = "Hired";
  }

  try {
    const response = await applicantStore.updateApplicant(
      formData,
      applicantID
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
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <q-inner-loading
    :showing="!pageLoaded"
    label="Please wait..."
    label-class="secondary"
    label-style="font-size: 1.1em"
  >
    <q-spinner-cube size="150px" color="indigo-14" />
  </q-inner-loading>
</template>
