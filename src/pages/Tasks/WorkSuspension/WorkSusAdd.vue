<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import WorkSusForm from "./WorkSusForm.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useWorkSusStore } from "src/stores/Tasks/WorkSuspension/worksus-store";

const link = redirect();
const worksusStore = useWorkSusStore();
const isSubmitting = ref(false);
const router = useRouter();
const current_user = SessionStorage.getItem("auth-store");

let initialValue = {
  recordno: null,
  dateSuspend: "",
  branch: "",
  reason: "",
  addedby: current_user,
  UserID: current_user,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Profile New Work Suspension?",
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
    const response = await worksusStore.saveWorkSus(formData);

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
    <WorkSusForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
