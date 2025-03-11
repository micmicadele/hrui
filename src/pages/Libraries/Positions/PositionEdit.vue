<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { usePositionStore } from "../../../stores/Libraries/Positions/position-store";
import PositionForm from "./PositionForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();

let initialValue = {
  Positn: "",
  job_classification: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Position Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const positionStore = usePositionStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const position_id = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await positionStore.getPosition(position_id);

  const { data } = response;

  if (data) {
    const { Positn, job_classification } = data;

    details.Positn = Positn;
    details.job_classification = job_classification;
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
    const response = await positionStore.updatePosition(formData, position_id);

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

    <PositionForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
