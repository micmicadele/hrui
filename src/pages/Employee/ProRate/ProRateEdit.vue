<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import ProRateForm from "./ProRateForm.vue";
import { useProRateStore } from "src/stores/Employee/ProRate/pro-rate-store";

const link = redirect();
const { fetchData, submitForm } = useProRateStore();
const isSubmitting = ref(false);
const router = useRouter();
const $q = useQuasar();
const uid = router.currentRoute.value.params.id;

const initialValue = {
  uid: uid,
  Employee: "",
};

const details = reactive(initialValue);

const getDetails = async () => {
  isSubmitting.value = true;

  try {
    const response = await fetchData({ uid: uid }, "show");

    const { data } = response;

    Object.keys(data).forEach((key) => {
      details[key] = data[key];
    });

    details["Employee"] = +data["EmpID"];
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Something went wrong, If issue persists please contact MIS Department.`,
    });

    link.dashboard_page();
  }
  isSubmitting.value = false;
  return;
};

onMounted(async () => {
  await getDetails();
});

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await submitForm(formData, "save");

    $q.notify({
      type: "positive",
      message: `${response.data?.message || "Data saved successfully."}`,
    });

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message:
        error?.response?.data?.message ||
        `Something went wrong, If issue persists please contact MIS Department.`,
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
    <ProRateForm
      :data="details"
      :action="storeData"
      :submitting="isSubmitting"
    />
  </PageWrapper>
</template>
