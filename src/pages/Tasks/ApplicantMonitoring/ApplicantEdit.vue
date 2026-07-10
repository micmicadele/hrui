<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, date, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useApplicantStore } from "src/stores/Tasks/ApplicantMonitoring/applicant-store";
import ApplicantForm from "./ApplicantForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { applicantSources } from "./constants/options";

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
  preEmpDateTo: "",
  preEmpStatus: "",
  BIreport: "",
  targetHiringdate: "",
  dateHired: "",
  applicationStatus: "",
  modifiedBy: emp_id,
  mrf_status: 0,
  salary: 0,
  remarks: "",
  applicantSource: "",
  applicantSourceOthers: "",
  status: 2,
  type: 2,
  currApplicationStatus: "",
  deptHeadInterviewPersonnel: "",
  hrInterviewPersonnel: 350,
  hrInterviewZoom: "",
  deptHeadInterviewZoom: "",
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
const empid = router.currentRoute.value.params.empid;

const applicantID = router.currentRoute.value.params.id;
const mrfID = router.currentRoute.value.params.mrfid;

const getDetails = async () => {
  const response = await applicantStore.getApplicantDetails(applicantID);

  const { data } = response;

  if (data) {
    for (const key in data) {
      if (key === "applicantSource" && !applicantSources.includes(data[key])) {
        details[key] = "Other";
        details.applicantSourceOthers = data[key];
        continue;
      }

      if (
        key == "hrInterviewPersonnel" ||
        key == "deptHeadInterviewPersonnel"
      ) {
        if (key == "hrInterviewPersonnel") {
          details[key] = data[key] ? +data[key] : 350;
        } else {
          details[key] = data[key] ? +data[key] : "";
        }

        continue;
      }

      details[key] = data[key];
      details.currApplicationStatus = data.applicationStatus;
    }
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

  if (details.currApplicationStatus == details.applicationStatus) {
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
  } else {
    if (details.applicationStatus == "Hired") {
      details.status = 4;
    }
    if (
      details.applicationStatus == "Unresponsive" ||
      details.applicationStatus == "For Pool" ||
      details.applicationStatus == "Not Qualified"
    ) {
      details.status = 2;
    }
  }

  const formData = {
    ...details,
    applicantSource:
      details.applicantSource == "Other"
        ? details.applicantSourceOthers
        : details.applicantSource,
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

onMounted(async () => {
  await sessionStorage.setItem("hr_emp_id", empid);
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
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
