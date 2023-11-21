<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { usePositionStore } from "../../../stores/Libraries/Positions/position-store";
import PositionForm from "./PositionForm.vue";

const link = redirect();

let initialValue = {
  Positn: "",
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
    const { Positn } = data;

    details.Positn = Positn;
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const redirectToParent = () => {
  router.push({
    name: "hr-route-position-dashboard",
  });
};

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

    <PositionForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <q-inner-loading
    :showing="!pageLoaded"
    label="Please wait..."
    label-class="secondary"
    label-style="font-size: 1.1em"
  >
    <q-spinner-cube size="150px" color="indigo-14" />
  </q-inner-loading>
</template>
