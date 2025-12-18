<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import WAIRForm from "./WAIRForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useWAIRStore } from "src/stores/Reports/WAIR/wair-store";
import { initialValue } from "./constants/initialval";

const $q = useQuasar();
const link = redirect();
const isSubmitting = ref(true);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const wairStore = useWAIRStore();
const data = reactive(initialValue);

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Do you want to save these details?",
  label: "Save",
});

const storeData = async () => {
  isSubmitting.value = false;

  // Filter out attributes from data that have no value
  const filteredData = Object.fromEntries(
    Object.entries(data).filter(([_, value]) => value !== null && value !== undefined && value !== "" && value !== 0)
  );

  const formData = {
    ...filteredData,
    UserID: empid,
    is_hr: is_hr == 1 ? true : false,
  };

  console.log(formData);

  try {
    const response = await wairStore.saveWAIR(formData);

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

  isSubmitting.value = true;
};
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn dense flat round color="primary" icon="arrow_back" class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page" />
      <PageTitle />
    </div>
    <WAIRForm :data="data" :action="storeData" :dialog="dialog" :submitting="isSubmitting" />
    <LoadingComponent :isSubmitting="!isSubmitting" />
  </PageWrapper>
</template>
