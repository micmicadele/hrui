<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import ILOForm from "./ILOForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useAccidentTypeStore } from "src/stores/Libraries/ILO/ilo-store";

const link = redirect();

let initialValue = {
  code: "",
  accident_type: "",
  remarks: "",
  type: 0,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update accident type details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const accidentStore = useAccidentTypeStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const accident_id = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await accidentStore.getAccidentType(accident_id);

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
    const response = await accidentStore.updateAccidentType(
      formData,
      accident_id
    );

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

    <ILOForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
