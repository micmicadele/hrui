<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import APEForm from "./APEForm.vue";
import { useAPEStore } from "../../../stores/Tasks/APE/ape-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";
import { useApeNoticePrinting } from "src/composables/useApeNoticePrinting";
import { useAsyncAction } from "src/composables/useAsyncAction";

const link = redirect();
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {
  id: "",
  empId: "",
  year: new Date().getFullYear(),
  clinical: "",
  medical: "",
  status: 0,
  dateApe: "",
  followUpClinical: "",
  followUpMedical: "",
  clinicalRecommendations: "",
  followUpRecommendations: "",
  deadlineMedical: "",
  dateFollowUp: "",
  addedBy: "",
  is_hr: is_hr,
  action: "edit",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update APE Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const id = ref("");
const apeStore = useAPEStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const { printNotice } = useApeNoticePrinting();
const { notifyError, notifySuccess } = useAsyncAction();

const getDetails = async () => {
  id.value = router.currentRoute.value.params.id;
  const response = await apeStore.getAPEDetails(id.value);
  const { data } = response;

  if (data) {
    const {
      id,
      empId,
      year,
      clinical,
      medical,
      dateApe,
      dateFollowUp,
      addedBy,
      status,
      followUpClinical,
      followUpMedical,
      deadlineMedical,
      clinicalRecommendations,
      followUpRecommendations,
    } = data;

    details.id = id;
    details.empId = +empId;
    details.year = year;
    details.clinical = clinical;
    details.medical = medical;
    details.dateApe = dateApe ? moment(dateApe).format("YYYY-MM-DD") : "";
    details.dateFollowUp = dateFollowUp
      ? moment(dateFollowUp).format("YYYY-MM-DD")
      : "";
    details.addedBy = addedBy;
    details.status = status;
    details.followUpClinical = followUpClinical;
    details.followUpMedical = followUpMedical;
    details.clinicalRecommendations = clinicalRecommendations;
    details.followUpRecommendations = followUpRecommendations;
    details.deadlineMedical = deadlineMedical
      ? moment(deadlineMedical).format("YYYY-MM-DD")
      : "";
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const update = async () => {
  isSubmitting.value = true;
  if (details.medical == "Class A" || details.followUpMedical == "Class A") {
    details.status = 1;
  }

  if (details.dateFollowUp != "" && details.status == 0) {
    details.status = 2;
  }

  const formData = {
    ...details,
  };

  try {
    const response = await apeStore.updateAPE(formData, details.id);

    notifySuccess(response.data.message);

    if (details.deadlineMedical != "") {
      if (details.status != 1) {
        await printNotice({
          empId: formData.empId,
          year: formData.year,
          errorMessage: "Failed to generate notice.",
        });
      }
      }

    link.dashboard_page();
  } catch (error) {
    notifyError(error);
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

    <APEForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :submitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="!pageLoaded" />
  </PageWrapper>
</template>
