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
  preEmpDateTo: "",
  preEmpStatus: "",
  BIreport: "",
  targetHiringdate: "",
  dateHired: "",
  applicationStatus: "",
  salary: 0,
  remarks: "",
  applicantSource: "",
  applicantSourceOthers: "",
  modifiedBy: emp_id,
  status: 2,
  type: 1,
  deptHeadInterviewPersonnel: "",
  hrInterviewPersonnel: 350,
  hrInterviewZoom: "",
  deptHeadInterviewZoom: "",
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

  if (data.applicationStatus == "") {
    if (data.hrInterview) {
      data.applicationStatus = "HR Interview " + data.hrInterview;
      if (data.hrInterview == "Qualified") {
        data.status = 1;
      } else {
        data.status = 0;
      }
    }
    if (data.deptHeadInterview) {
      data.applicationStatus = "Dept Head Interview " + data.deptHeadInterview;
      if (data.deptHeadInterview == "Qualified") {
        data.status = 1;
      } else {
        data.status = 0;
      }
    }
    if (data.presidentApprovalDate) {
      data.applicationStatus = "Approved By President/COO";

      data.status = 1;
    }
    if (data.BIreport) {
      data.applicationStatus = "Investigation " + data.BIreport;
      if (data.deptHeadInterview == "W/Findings") {
        data.status = 0;
      } else {
        data.status = 2;
      }
    }
    if (data.preEmpStatus) {
      data.applicationStatus = data.preEmpStatus;
      data.status = 3;
    }
    if (data.targetHiringdate) {
      data.applicationStatus =
        "Target Hiring Date was set to " + data.targetHiringdate;
      data.status = 3;
    }
    if (data.dateHired) {
      data.applicationStatus = "Hired";
      data.status = 4;
    }
  } else {
    if (data.applicationStatus == "Hired") {
      data.status = 4;
    }
    if (
      data.applicationStatus == "Backed out/Unresponsive" ||
      data.applicationStatus == "For Pool" ||
      data.applicationStatus == "Not Qualified"
    ) {
      data.status = 2;
    }
  }

  const formData = {
    ...data,
    applicantSource:
      data.applicantSource == "Other"
        ? data.applicantSourceOthers
        : data.applicantSource,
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
