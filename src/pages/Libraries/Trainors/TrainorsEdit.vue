<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useTrainorStore } from "src/stores/Libraries/TrainingDirectory/directory-store";
import TrainorsForm from "./TrainorsForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();

let initialValue = {
  trainor_name: "",
  contact_number: "",
  specialization: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Trainor Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const trainorStore = useTrainorStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const trainor_id = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await trainorStore.getTrainor(trainor_id);

  const { data } = response;

  if (data) {
    for (let key in data) {
      details[key] = data[key];
    }
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const redirectToParent = () => {
  router.push({
    name: "hr-route-trainors-dashboard",
  });
};

const update = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await trainorStore.updateTrainor(formData, trainor_id);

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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <TrainorsForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
