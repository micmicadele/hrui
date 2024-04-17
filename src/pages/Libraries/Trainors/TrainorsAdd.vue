<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useTrainorStore } from "src/stores/Libraries/TrainingDirectory/directory-store";
import { useRouter } from "vue-router";
import TrainorsForm from "./TrainorsForm.vue";
import { useQuasar } from "quasar";

const link = redirect();
const trainorStore = useTrainorStore();
const isSubmitting = ref(false);
const router = useRouter();

const initialValue = {
  Positn: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Trainor?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-trainors-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  try {
    const response = await trainorStore.saveTrainors(formData);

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
    <TrainorsForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
