<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import TrainingForm from "./TrainingForm.vue";
import { useQuasar } from "quasar";
import { useTrainingBondStore } from "src/stores/Employee/TrainingBond/bond-store";

const link = redirect();
const trainingBondStore = useTrainingBondStore();
const isSubmitting = ref(false);

const initialValue = {
  uid: null,
  Employee: "",
  EmpID: "",
  SemDateFrom: "",
  SemDateTo: "",
  Subject: "",
  SemTitle: "",
  Address: "",
  Trainingcenter: "",
  Remarks: "",
  Speaker: "",
  StartBond: "",
  EndBond: "",
  Reportdate: "",
  copy: "201 File/",
  Amount: 0,
  Speaker: "",
  IDPres: "",
  IDNum: "",
  is_editing: false,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Training Bond Details?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;

  //set empid
  data.EmpID = data.Employee;

  const formData = {
    ...data,
  };

  try {
    const response = await trainingBondStore.saveTrainingBond(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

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
    <TrainingForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
