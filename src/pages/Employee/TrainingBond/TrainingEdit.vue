<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import TrainingForm from "./TrainingForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useTrainingBondStore } from "src/stores/Employee/TrainingBond/bond-store";

const link = redirect();

let initialValue = {
  uid: null,
  EmpID: "",
  Employee: "",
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
  IDPres: "",
  IDNum: "",
  is_editing: true,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Training Bond Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const trainingBondStore = useTrainingBondStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const bond_id = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await trainingBondStore.getBondDetails(bond_id);

  const { data } = response;

  if (data) {
    Object.assign(details, data);
    details.Employee = +data.EmpID;
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const update = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <TrainingForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
