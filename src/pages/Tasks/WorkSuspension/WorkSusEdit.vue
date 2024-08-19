<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useWorkSusStore } from "src/stores/Tasks/WorkSuspension/worksus-store";
import WorkSusForm from "./WorkSusForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const current_user = SessionStorage.getItem("auth-store");

let initialValue = {
  recordno: null,
  dateSuspend: "",
  branch: "",
  reason: "",
  UserID: current_user,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Work Suspension Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const worksusStore = useWorkSusStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const recordno = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await worksusStore.getWorkSus(recordno);

  const { data } = response;

  if (data) {
    Object.assign(details, data);
  }

  pageLoaded.value = true;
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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <WorkSusForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
