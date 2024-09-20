<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "../constants/route-names";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import AwardsAndRecognitionForm from "./AwardsAndRecognitionForm.vue";
import { SessionStorage, useQuasar } from "quasar";
import { reactive, ref, onMounted } from "vue";
import { useAwardsAndRecogStore } from "src/stores/Employee/AwardsAndRecognition/awards-and-recog-store";

const link = redirect();
const router = useRouter();
const $q = useQuasar();
const awardsAndRecogStore = useAwardsAndRecogStore();
const empid = SessionStorage.getItem("auth-store");
const isSubmitting = ref(false);
const Employee = router.currentRoute.value.params.empid;

const initialValue = {
  Employee: +Employee,
  EmpId: Employee,
  UserID: empid,
  dFrom: "",
  CoName: "",
  division: "",
  Department: "",
  Positn: "",
  Salary: 0,
  Remarks: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Are you sure you want to save the details?",
  label: "Save",
});

const details = reactive(initialValue);

const fetchDetails = async () => {
  isSubmitting.value = true;
  try {
    const response = await awardsAndRecogStore.getEmployeeDetails(Employee);

    const { data } = response;

    if (data) {
      Object.assign(details, data);
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
    link.awards_page(Employee);
  }
  isSubmitting.value = false;
};

const validate = () => {
  if (details.dFrom == "") {
    return false;
  }
  if (details.Department == "") {
    return false;
  }
  if (details.Positn == "") {
    return false;
  }
  if (details.CoName == "") {
    return false;
  }
  if (details.division == "") {
    return false;
  }
  if (details.Salary == 0 || details.Salary == "") {
    return false;
  }
  if (details.Remarks == "") {
    return false;
  }

  return true;
};

const storeData = async () => {
  isSubmitting.value = true;

  const is_valid = validate();

  if (!is_valid) {
    $q.notify({
      type: "negative",
      message: `Please complete the form.`,
    });
    isSubmitting.value = false;
    return;
  }

  const formData = {
    ...details,
  };

  try {
    const response = await awardsAndRecogStore.saveAwardsAndRecognition(
      formData
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.awards_page(Employee);
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
};

onMounted(async () => {
  await fetchDetails();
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
        @click="link.awards_page(Employee)"
      />
      <PageTitle />
    </div>

    <AwardsAndRecognitionForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
