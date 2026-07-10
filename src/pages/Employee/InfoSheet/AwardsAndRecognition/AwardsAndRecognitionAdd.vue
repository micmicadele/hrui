<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "../constants/route-names";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import AwardsAndRecognitionForm from "./AwardsAndRecognitionForm.vue";
import { SessionStorage, useQuasar } from "quasar";
import { reactive, ref } from "vue";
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
  EmpID: Employee,
  UserID: empid,
  Date: "",
  remarks: "",
  Awards: "",
  lastupdated: empid,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Are you sure you want to save the details?",
  label: "Save",
});

const details = reactive(initialValue);

const validate = () => {
  if (details.Date == "") {
    return false;
  }
  if (details.Awards == "") {
    return false;
  }
  if (details.remarks == "") {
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
