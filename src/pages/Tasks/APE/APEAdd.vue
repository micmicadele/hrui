<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import APEForm from "./APEForm.vue";
import { useAPEStore } from "../../../stores/Tasks/APE/ape-store";
import { useApeNoticePrinting } from "src/composables/useApeNoticePrinting";
import { useAsyncAction } from "src/composables/useAsyncAction";

const link = redirect();
const apeStore = useAPEStore();
const isSubmitting = ref(false);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const { printNotice } = useApeNoticePrinting();
const { notifyError, notifySuccess } = useAsyncAction();

const initialValue = {
  empId: "",
  year: new Date().getFullYear(),
  clinical: "",
  medical: "",
  dateApe: "",
  dateFollowUp: "",
  followUpClinical: "",
  deadlineMedical: "",
  followUpMedical: "",
  status: 0,
  addedBy: empid,
  is_hr: is_hr,
  action: "save",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New APE?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const clearForm = () => {
  data.empId = "";
  data.year = new Date().getFullYear();
  data.clinical = "";
  data.medical = "";
  data.dateApe = "";
  data.dateFollowUp = "";
  data.deadlineMedical = "";
  data.followUpClinical = "";
  data.followUpMedical = "";
  data.status = 0;
  data.clinicalRecommendations = "";
  data.followUpRecommendations = "";
};

const storeData = async () => {
  isSubmitting.value = true;

  if (data.medical == "Class A" || data.followUpMedical == "Class A") {
    data.status = 1;
  }

  if (data.dateFollowUp != "") {
    data.status = 2;
  }

  const formData = {
    ...data,
  };

  try {
    const response = await apeStore.saveAPE(formData);

    notifySuccess(response.data.message);

    if (data.deadlineMedical != "") {
      await printNotice({
        empId: formData.empId,
        year: formData.year,
        errorMessage: "Failed to generate notice.",
      });
    }

    clearForm();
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
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :submitting="isSubmitting"
    />
  </PageWrapper>
</template>
