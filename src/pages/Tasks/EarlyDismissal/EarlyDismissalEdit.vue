<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useEarlyDismissalStore } from "src/stores/Tasks/EarlyDismissal/early-dismissal";
import EarlyDismissalForm from "./EarlyDismissalForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const $q = useQuasar();
const router = useRouter();
const recordno = router.currentRoute.value.params.id;
const current_user = SessionStorage.getItem("auth-store");

let initialValue = {
  recordno: recordno,
  dateDismiss: "",
  branch: "",
  reason: "",
  hoursRequired: 6,
  UserID: current_user,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Early Dismissal Details?",
  label: "Update",
});

const details = reactive(initialValue);
const earlyDismissalStore = useEarlyDismissalStore();
const isSubmitting = ref(false);

const getDetails = async () => {
  isSubmitting.value = true;

  const response = await earlyDismissalStore.getEarlyDismissal(recordno);

  const { data } = response;

  if (data) {
    Object.assign(details, data);
  }

  isSubmitting.value = false;
};

onMounted(async () => {
  await getDetails();
});

const update = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <EarlyDismissalForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="isSubmitting" />
</template>
