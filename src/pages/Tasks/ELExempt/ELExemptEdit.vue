<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import ELExemptForm from "./ELExemptForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useELExemptionStore } from "src/stores/Tasks/ELExempt/el-exempt";

const link = redirect();
const $q = useQuasar();
const router = useRouter();
const recordno = router.currentRoute.value.params.id;
const current_user = SessionStorage.getItem("auth-store");

let initialValue = {
  id: recordno,
  reason: "",
  divisions: "",
  fromDate: "",
  toDate: "",
  status: 0,
  updated_by: current_user,
  UserID: current_user,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update EL Exemption Details?",
  label: "Update",
});

const details = reactive(initialValue);
const elExemptionStore = useELExemptionStore();
const isSubmitting = ref(false);

const getDetails = async () => {
  isSubmitting.value = true;

  const response = await elExemptionStore.getELExemption(recordno);

  const { data } = response;

  if (data) {
    Object.assign(details, data);
  }

  details.updated_by = current_user;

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
    const response = await elExemptionStore.saveELExemption(formData);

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

    <ELExemptForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="isSubmitting" />
</template>
