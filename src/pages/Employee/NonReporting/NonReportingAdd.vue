<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import NonReportingForm from "./NonReportingForm.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useNonReportingStore } from "src/stores/Employee/NonReporting/non-reporting-store";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { useRouter } from "vue-router";

const link = redirect();
const { saveData } = useNonReportingStore();
const { notifyError, notifySuccess } = useAsyncAction();
const userID = SessionStorage.getItem("auth-store");

const isSubmitting = ref(false);

const initialValue = {
  uid: null,
  empid: "",
  periodFrom: "",
  periodTo: "",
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
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  try {
    const response = await saveData(formData);

    notifySuccess(response?.data?.message);

    link.dashboard_page();
  } catch (error) {
    notifyError(
      `${
        error.response.data.message || "Something went wrong, please try again."
      }`
    );
  }
  isSubmitting.value = false;
  return;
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
    <NonReportingForm
      :formData="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
