<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { reactive, ref } from "vue";
import { useQuasar } from "quasar";
import APEForm from "./APEForm.vue";
import { useAPEStore } from "src/stores/Tasks/APE/ape-store";

const apeStore = useAPEStore();
const isSubmitting = ref(false);

const initialValue = {
  empId: "",
  year: new Date().getFullYear(),
  clinical: "",
  medical: "",
  dateApe: "",
  dateFollowUp: "",
  followUpClinical: "",
  followUpMedical: "",
  status: 0,
  addedBy: 100001,
  is_hr: 0,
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
  data.followUpClinical = "";
  data.followUpMedical = "";
  data.status = 0;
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
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page>
        <PageWrapper>
          <div class="flex">
            <PageTitle />
          </div>
          <APEForm
            :data="data"
            :action="storeData"
            :dialog="dialog"
            :isSubmitting="isSubmitting"
          /> </PageWrapper></q-page
    ></q-page-container>
  </q-layout>
</template>
