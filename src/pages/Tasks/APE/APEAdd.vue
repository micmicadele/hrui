<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import APEForm from "./APEForm.vue";
import { useAPEStore } from "../../../stores/Tasks/APE/ape-store";

const link = redirect();
const apeStore = useAPEStore();
const isSubmitting = ref(false);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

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
  } else if (data.medical == "Class B" || data.followUpMedical == "Class B") {
    data.status = 1;
  }
  const formData = {
    ...data,
  };

  try {
    const response = await apeStore.saveAPE(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    if (data.deadlineMedical != "") {
      //
      const print = await apeStore.printNoticeForAPE({
        EmpID: formData.empId,
        year: formData.year,
      });

      const { responseURL } = print?.request;

      if (responseURL) {
        window.open(
          responseURL,
          `NOTICE_OF_FOLLOW_UP_${formData.empId}_${formData.year}`,
          "status=1,toolbar=1,menubar=1"
        );
      }
    }

    clearForm();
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
    <APEForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
