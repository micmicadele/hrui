<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import MRFForm from "./MRFForm.vue";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";

const link = redirect();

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
  icon: "update",
  title: "Update MRF Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const id = ref("");
const mrfStore = useMRFStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const mrfID = router.currentRoute.value.params.mrfid;
const applicantID = router.currentRoute.value.params.id;

const getDetails = async () => {
  id.value = router.currentRoute.value.params.id;
  const response = await mrfStore.getMRFDetails(id.value);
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

  if (e.hrInterview) {
    applicationStatus = "HR Interview " + e.hrInterview;
  }
  if (e.deptHeadInterview) {
    applicationStatus = "Dept Head Interview " + e.deptHeadInterview;
  }
  if (e.presidentApprovalDate) {
    applicationStatus = "Approved By President/COO";
  }
  if (e.BIreport) {
    applicationStatus = "Investigation " + e.BIreport;
  }
  if (e.preEmpStatus) {
    applicationStatus = e.preEmpStatus;
  }
  if (e.targetHiringdate) {
    applicationStatus =
      "Target Hiring Date was set to " + e.targetHiringdate.$d;
  }
  if (e.dateHired) {
    applicationStatus = "Hired";
  }
  try {
    const response = await mrfStore.updateMRF(formData, details.rsNo);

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
