<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import MRFForm from "./MRFForm.vue";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { usePositionStore } from "src/stores/Libraries/Positions/position-store";

const link = redirect();
const { openBlobUrl } = usePrintBlob();
const router = useRouter();
const is_hr = SessionStorage.getItem("is_hr");
const { notifyError, notifySuccess } = useAsyncAction();
const positionStore = usePositionStore();
const rsNumber = router.currentRoute.value.params.id;
const initialValue = {
  PosID: null,
  jobDescriptionId: "",
  rsNo: "",
  branch: "",
  department: "",
  position: "",
  noofpersonnel: "",
  purpose: "",
  salaryRange: "",
  gender: "",
  age: "",
  nature: "",
  levelOfEmployement: "",
  academic: "",
  workexp: "",
  contractual: "",
  replace: "",
  requestby: "",
  chkby: "",
  chkby1: "CABANGON, DANNICA NICOLE ALTUNA",
  recapp: "",
  approveby: "",
  status: 0,
  requested_empid: "",
  is_hr: is_hr,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update MRF Details?",
  label: "Update",
});

const details = reactive(initialValue);
const id = ref("");
const mrfStore = useMRFStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();

const getDetails = async () => {
  id.value = rsNumber;
  const response = await mrfStore.getMRFDetails(id.value);
  const { data } = response.data;

  if (data) {
    const {
      jobDescriptionId,
      branch,
      rsno,
      workexp,
      salary2,
      salary1,
      requestby,
      replace,
      recapp,
      purpose,
      position,
      noofpersonnel,
      levelID,
      gender,
      nature,
      department,
      contractual,
      chkby1,
      chkby,
      approveby,
      age1,
      age2,
      academic,
      status,
      requested_empid,
    } = data;

    details.status = status;
    details.requested_empid = requested_empid;
    details.jobDescriptionId = jobDescriptionId;
    details.rsNo = rsno;
    details.branch = branch;
    details.workexp = workexp;
    details.requestby = requestby;
    details.replace = replace;
    details.position = position;
    details.department = department;
    details.recapp = recapp;
    details.academic = academic;
    details.approveby = approveby;
    details.chkby = chkby;
    details.chkby1 = chkby1;
    details.contractual = contractual;
    details.nature = nature;
    details.gender = gender;
    details.noofpersonnel = noofpersonnel;
    details.purpose = purpose;
    details.age = (age1 ? age1 : 0) + "-" + (age2 ? age2 : 0);
    details.salaryRange =
      (salary1 ? salary1 : 0) + "-" + (salary2 ? salary2 : 0);
    details.levelOfEmployement =
      levelID == 1
        ? "Executive"
        : levelID == 2
        ? "Managerial"
        : levelID == 3
        ? "Supervisory"
        : levelID == 4
        ? "Rank & File"
        : "Consultant";
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const printMRF = async () => {
  try {
    const response = await mrfStore.printMRF(rsNumber);
    openBlobUrl(response, "mrf_" + rsNumber);
  } catch (error) {
    notifyError(
      error,
      "Failed to print mrf, please try printing on the dashboard."
    );
  }
};

const printPositionDetails = async (position_id) => {
  try {
    const response = await positionStore.printPositionDetails(position_id);
    openBlobUrl(response, `job_description_${position_id}`);
  } catch (error) {
    notifyError(error, "Error printing position details.");
  }

  return;
};

const update = async () => {
  isSubmitting.value = true;

  const salary = details.salaryRange.split("-");
  const ageRange = details.age.split("-");

  const formData = {
    levelID: details.levelOfEmployement,
    salary1: +salary[0] ? +salary[0] : 0,
    salary2: +salary[1] ? +salary[1] : 0,
    age1: +ageRange[0] ? +ageRange[0] : 0,
    age2: +ageRange[1] ? +ageRange[1] : 0,
    levelID:
      details.levelOfEmployement == "Executive"
        ? 1
        : details.levelOfEmployement == "Managerial"
        ? 2
        : details.levelOfEmployement == "Supervisory"
        ? 3
        : details.levelOfEmployement == "Rank and File"
        ? 4
        : 4.1,
    ...details,
  };
  if (details.branch == "") {
    $q.notify({
      type: "negative",
      message: `Branch is Required`,
    });

    return;
  }

  if (details.department == "") {
    $q.notify({
      type: "negative",
      message: `Department is Required`,
    });

    return;
  }

  if (details.position == "") {
    $q.notify({
      type: "negative",
      message: `Position is Required`,
    });

    return;
  }

  if (details.purpose == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate purpose.`,
    });

    return;
  }

  if (details.noofpersonnel == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate required no. of personnel!`,
    });

    return;
  }
  if (details.requestby == "") {
    $q.notify({
      type: "negative",
      message: `The 'Requested By' field is required.`,
    });

    return;
  }
  try {
    const response = await mrfStore.updateMRF(formData, details.rsNo);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    //add print
    await printMRF(response?.data?.rsno);
    //print jd
    await printPositionDetails(formData.PosID);

    link.dashboard_page();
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
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
