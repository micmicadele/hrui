<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";
import { useRouter } from "vue-router";

import SkipLevelForm from "./SkipLevelForm.vue";

const link = redirect();
const mrfStore = useMRFStore();
const isSubmitting = ref(false);
const router = useRouter();
const name = SessionStorage.getItem("user_name");

const initialValue = {
  total_score_A: 0,
  total_score_B: 0,
  total_score_C: 0,
  year: new Date().getFullYear(),
  period: "",
  date_posted: "",
  evaluators: null,
  evaluee: "",
  status: 0,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Skip Level Assessment?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-skip-level-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  if (data.requestby == "") {
    $q.notify({
      type: "negative",
      message: `The 'Requested By' field is required.`,
    });

    return;
  }
  try {
    const response = await mrfStore.saveMRF(formData);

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
    <SkipLevelForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
