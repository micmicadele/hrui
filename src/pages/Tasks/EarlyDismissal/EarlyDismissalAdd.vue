<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import EarlyDismissalForm from "./EarlyDismissalForm.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useEarlyDismissalStore } from "src/stores/Tasks/EarlyDismissal/early-dismissal";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const earlyDismissalStore = useEarlyDismissalStore();
const isSubmitting = ref(false);
const current_user = SessionStorage.getItem("auth-store");

let initialValue = {
  recordno: null,
  dateDismiss: "",
  branch: "",
  reason: "",
  hoursRequired: 0,
  addedby: current_user,
  UserID: current_user,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Order New Early Dismissal?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  try {
    const response = await earlyDismissalStore.saveEarlyDismissal(formData);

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
    <EarlyDismissalForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
