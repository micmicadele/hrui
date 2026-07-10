<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref } from "vue";
import NonReportingForm from "./NonReportingForm.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useNonReportingStore } from "src/stores/Employee/NonReporting/non-reporting-store";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { useRouter } from "vue-router";
import { getDaysBetween } from "src/hooks/dataManipulation";

const link = redirect();
const router = useRouter();

const { saveData, fetchData } = useNonReportingStore();
const { notifyError, notifySuccess } = useAsyncAction();

const userID = SessionStorage.getItem("auth-store");
const uid = router.currentRoute.value.params.id;

const isSubmitting = ref(false);

const initialValue = {
  uid: uid,
  empid: "",
  periodFrom: "",
  periodTo: "",
  type: null,
  remarks: "",
  requested_by: userID,
  last_log: "",
  days_absent: "",
  approved_by: "",
  forwarded_to: "",
};

const data = reactive(initialValue);

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Are you sure you want to save this data?",
  label: "Save",
});

const storeData = async () => {
  if (getDaysBetween(data.periodFrom, data.periodTo) != data.days_absent) {
    notifyError(
      "",
      "The notice period does not match the number of days the employee was absent."
    );
    return;
  }

  const formData = {
    ...data,
  };

  isSubmitting.value = true;
  try {
    const response = await saveData(formData);

    notifySuccess(response?.data?.message);

    link.dashboard_page();
  } catch (error) {
    notifyError(
      error?.response?.data?.message,
      `${"Something went wrong, please try again."}`
    );
  }
  isSubmitting.value = false;
  return;
};

const fetchDetails = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  try {
    const response = await fetchData(formData);

    notifySuccess(response?.data?.message);

    if (response) {
      Object.assign(data, response?.data);
    }
  } catch (error) {
    notifyError(
      error?.response?.data?.message,
      `${
        error?.response?.data?.message ||
        "Something went wrong, please try again."
      }`
    );
  }
  isSubmitting.value = false;
  return;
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
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
    <NonReportingForm
      :formData="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
