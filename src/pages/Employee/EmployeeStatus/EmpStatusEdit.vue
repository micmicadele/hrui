<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import EmpStatusForm from "./EmpStatusForm.vue";
import { useEmployeeStatusStore } from "src/stores/Employee/Status/employee-status-store";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const router = useRouter();
const $q = useQuasar();
const isSubmitting = ref(false);
const empStatusStore = useEmployeeStatusStore();
const empid = SessionStorage.getItem("auth-store");
const uid = router.currentRoute.value.params.id;

const initialValue = {
  UserID: empid,
  Employee: "",
  reason: "",
  include: "",
  exclude: "",
  separation: "",
  remarks: "",
  uid: null,
  cancel: 0,
  posted: 0,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save new employee status?",
  label: "Save",
});

const details = reactive(initialValue);

const getDetails = async () => {
  isSubmitting.value = true;
  try {
    const response = await empStatusStore.getEmployeeStatus(uid);
    if (response) {
      Object.assign(details, response.data);
      details.Employee = response.data.empid;
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "An Error Occured"}`,
    });
  }

  isSubmitting.value = false;
  return;
};

const saveStatus = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
    uid: uid,
  };

  try {
    const response = await empStatusStore.saveEmployeeStatus(formData);

    $q.notify({
      type: "positive",
      message: `${response?.data?.message || `Status has been added!`}`,
    });

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.message || "An Error Occured"}`,
    });
  }

  isSubmitting.value = false;
  return;
};

onMounted(async () => {
  await getDetails();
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
    <EmpStatusForm
      :data="details"
      :action="saveStatus"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
