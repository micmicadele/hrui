<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import WAIRForm from "./WAIRForm.vue";
import { useWAIRStore } from "src/stores/Reports/WAIR/wair-store";
import { initialValue } from "./constants/initialval";

const isSubmitting = ref(true);
const pageLoaded = ref(false);
const $q = useQuasar();
const link = redirect();
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const wairStore = useWAIRStore();


const details = reactive(initialValue);

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Do you want to update these details?",
  label: "Update",
});

const updateData = async () => {
  pageLoaded.value = false;

  const formData = {
    ...details,
    is_hr: is_hr,
    UserID: empid,
  };

  try {
    const response = await wairStore.updateWAIRReport(formData);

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

  pageLoaded.value = true;
};
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn dense flat round color="primary" icon="arrow_back" class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page" />
      <PageTitle />
    </div>

    <WAIRForm :data="details" :action="updateData" :dialog="dialog" :isSubmitting="pageLoaded" />
    <LoadingComponent :isSubmitting="!pageLoaded" />
  </PageWrapper>
</template>
