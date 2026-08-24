<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";
import { useRouter } from "vue-router";
import MRFForm from "./MRFForm.vue";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { usePositionStore } from "src/stores/Libraries/Positions/position-store";

const link = redirect();
const { openBlobUrl } = usePrintBlob();
const mrfStore = useMRFStore();
const { notifyError, notifySuccess } = useAsyncAction();
const positionStore = usePositionStore();
const isSubmitting = ref(false);
const router = useRouter();
const name = SessionStorage.getItem("user_name");
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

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
  requestby: name,
  chkby: "",
  chkby1: "CABANGON, DANNICA NICOLE ALTUNA",
  recapp: "",
  approveby: "",
  status: is_hr == 1 ? 0 : 5,
  requested_empid: empid,
  is_hr: is_hr,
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

const printMRF = async (id) => {
  try {
    const response = await mrfStore.printMRF(id);
    openBlobUrl(response, "mrf_" + id);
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

const storeData = async () => {
  isSubmitting.value = true;

  const salary = data.salaryRange.split("-");
  const ageRange = data.age.split("-");

  const formData = {
    salary1: salary[0],
    salary2: salary[1],
    age1: ageRange[0],
    age2: ageRange[1],
    levelID:
      data.levelOfEmployement == "Executive"
        ? 1
        : data.levelOfEmployement == "Managerial"
        ? 2
        : data.levelOfEmployement == "Supervisory"
        ? 3
        : data.levelOfEmployement == "Rank and File"
        ? 4
        : 4.1,
    ...data,
  };

  if (data.branch == "") {
    $q.notify({
      type: "negative",
      message: `Branch is Required`,
    });

    return;
  }

  if (data.department == "") {
    $q.notify({
      type: "negative",
      message: `Department is Required`,
    });

    return;
  }

  if (data.position == "") {
    $q.notify({
      type: "negative",
      message: `Position is Required`,
    });

    return;
  }

  if (data.purpose == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate purpose.`,
    });

    return;
  }

  if (data.noofpersonnel == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate required no. of personnel!`,
    });

    return;
  }
  if (data.requestby == "") {
    $q.notify({
      type: "negative",
      message: `The 'Requested By' field is required.`,
    });

    return;
  }
  try {
    const response = await mrfStore.saveMRF(formData);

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
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
