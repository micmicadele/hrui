<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useALStore } from "../../../stores/Tasks/AL/al-store";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import ALForm from "./ALForm.vue";

const link = redirect();
const ALStore = useALStore();
const isSubmitting = ref(false);
const router = useRouter();

const initialValue = {
  empId: "",
  type: "",
  meetingId: "",
  interviewDateTime: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Transaction?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-acknowledgement-letter-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  try {
    const response = await ALStore.saveALs(formData);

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
    <ALForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
