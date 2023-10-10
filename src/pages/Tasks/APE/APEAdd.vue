<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useRouter } from "vue-router";
import APEForm from "./APEForm.vue";
import { useAPEStore } from "../../../stores/Tasks/APE/ape-store";

const link = redirect();
const apeStore = useAPEStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {
  empId: "",
  year: new Date().getFullYear(),
  clinical: "",
  medical: "",
  dateApe: "",
  dateFollowUp: "",
  status: 0,
  addedBy: empid,
  is_hr: is_hr,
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

const redirectToParent = () => {
  router.push({ name: "hr-route-ape-result-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;
  if (data.medical == "Class A") {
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
    <APEForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
