<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useRouter } from "vue-router";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import CFDForm from "./CFDForm.vue";

const link = redirect();
const cfdStore = useCFDStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {
  effectivityDate: "",
  reason: "",
  addedBy: empid,
  approved: 350,
  status: 0,
  empId: "",
  is_hr: is_hr,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Dismemberment Request?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-calamity-fund-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  try {
    const response = await cfdStore.saveCFD(formData);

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
    <CFDForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
