<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, date, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useApplicantStore } from "src/stores/Tasks/ApplicantMonitoring/applicant-store";
import ApplicantForm from "./ApplicantForm.vue";

const emp_id = SessionStorage.getItem("auth-store");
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
  modifiedBy: emp_id,
  mrf_status: 0,
  salary: 0,
  remarks: "",
  status: 2,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Applicant Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const applicantStore = useApplicantStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const applicantID = router.currentRoute.value.params.id;
const mrfID = router.currentRoute.value.params.mrfid;

const getDetails = async () => {
  const response = await applicantStore.getApplicantDetails(applicantID);

  const { data } = response;

  if (data) {
    const {
      mrfID,
      firstName,
      middleName,
      lastName,
      statusOfEmployment,
      hrInterview,
      deptHeadInterview,
      deptHeadInterviewDate,
      interviewDate,
      presidentApprovalDate,
      preEmpDate,
      preEmpStatus,
      BIreport,
      targetHiringdate,
      dateHired,
      salary,
      remarks,
    } = data;

    details.mrfID = mrfID;
    details.firstName = firstName;
    details.middleName = middleName;
    details.lastName = lastName;
    details.statusOfEmployment = statusOfEmployment;
    details.hrInterview = hrInterview;
    details.deptHeadInterview = deptHeadInterview;
    details.deptHeadInterviewDate = deptHeadInterviewDate;
    details.interviewDate = interviewDate;
    details.presidentApprovalDate = presidentApprovalDate;
    details.preEmpDate = preEmpDate;
    details.preEmpStatus = preEmpStatus;
    details.BIreport = BIreport;
    details.targetHiringdate = targetHiringdate;
    details.dateHired = dateHired;
    details.remarks = remarks;
    details.salary = salary;
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const redirectToParent = (mrfID) => {
  router.push({
    name: "hr-route-applicant-monitoring-dashboard",
    params: { mrfid: mrfID },
  });
};

const update = async () => {
  isSubmitting.value = true;

  if (details.hrInterview) {
    details.applicationStatus = "HR Interview " + details.hrInterview;
    if (details.hrInterview == "Qualified") {
      details.status = 1;
    } else {
      details.status = 0;
    }
  }
  if (details.deptHeadInterview) {
    details.applicationStatus =
      "Dept Head Interview " + details.deptHeadInterview;
    if (details.deptHeadInterview == "Qualified") {
      details.status = 1;
    } else {
      details.status = 0;
    }
  }
  if (details.presidentApprovalDate) {
    details.applicationStatus = "Approved By President/COO";

    details.status = 1;
  }
  if (details.BIreport) {
    details.applicationStatus = "Investigation " + details.BIreport;
    if (details.deptHeadInterview == "W/Findings") {
      details.status = 0;
    } else {
      details.status = 2;
    }
  }
  if (details.preEmpStatus) {
    details.applicationStatus = details.preEmpStatus;
    details.status = 3;
  }
  if (details.targetHiringdate) {
    details.applicationStatus =
      "Target Hiring Date was set to " + details.targetHiringdate;
    details.status = 3;
  }
  if (details.dateHired) {
    details.applicationStatus = "Hired";
    details.status = 4;
  }

  const formData = {
    ...details,
  };

  try {
    const response = await applicantStore.updateApplicant(
      formData,
      applicantID
    );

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
