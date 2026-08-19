<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import PayCoForm from "./ILOForm.vue";
import { useQuasar } from "quasar";
import { useAccidentTypeStore } from "src/stores/Libraries/ILO/ilo-store";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const accidentTypeStore = useAccidentTypeStore();
const isSubmitting = ref(false);

const initialValue = {
  code: "",
  accident_type: "",
  remarks: "",
  type: 0,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save new accident type?",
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
    const response = await accidentTypeStore.saveAccidentType(formData);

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
    <PayCoForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
