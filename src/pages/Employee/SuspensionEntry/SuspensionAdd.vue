<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import SuspensionForm from "src/pages/Employee/SuspensionEntry/SuspensionForm.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store";
import { useRouter } from "vue-router";
import { SessionStorage, useQuasar } from "quasar";
import moment from "moment";

const link = redirect();
const router = useRouter();
const isSubmitting = ref(false);
const suspensionEntryStore = useSuspensionEntryStore();
const is_hr = SessionStorage.getItem("is_hr");
const hr_emp_id = SessionStorage.getItem("hr_emp_id");
const $q = useQuasar();

const initialValues = {
  EmpID: is_hr == 1 ? "" : hr_emp_id,
  ViolationID: "",
  SuspensionDates: [],
  is_hr: is_hr == 1 ? true : false,
  hr_emp_id: hr_emp_id,
};

const data = reactive(initialValues);

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Suspension Dates?",
  label: "Save",
});

const redirectToParent = () => {
  return router.push({ name: "hr-route-suspension-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    susDates: data.SuspensionDates.map((date) =>
      moment(date.date).format("YYYY-MM-DD")
    ),
    ...data,
  };

  if (data.SuspensionDates.length == 0) {
    $q.notify({
      type: "negative",
      message: `No suspension dates selected`,
    });
  }

  try {
    const response = await suspensionEntryStore.saveSuspensions(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    redirectToParent();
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
    <SuspensionForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
