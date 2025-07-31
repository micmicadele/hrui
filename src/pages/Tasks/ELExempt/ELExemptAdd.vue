<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import ELExemptForm from "./ELExemptForm.vue";
import { SessionStorage, useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useELExemptionStore } from "src/stores/Tasks/ELExempt/el-exempt";

const link = redirect();
const elExemptionStore = useELExemptionStore();
const isSubmitting = ref(false);
const current_user = SessionStorage.getItem("auth-store");

let initialValue = {
  reason: "",
  divisions: "",
  fromDate: "",
  toDate: "",
  status: 0,
  created_by: current_user,
  UserID: current_user,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Order New EL Exemption?",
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
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
    <ELExemptForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
