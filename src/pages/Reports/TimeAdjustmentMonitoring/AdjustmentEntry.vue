<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import AdjustmentForm from "./AdjustmentForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useRouter } from "vue-router";
import { useTimeRecordAdjustmentStore } from "src/stores/Reports/TimeAdjustment/time-adj-store";
import { usePrintBlob } from "src/composables/usePrintBlob";

const link = redirect();
const router = useRouter();
const adjStore = useTimeRecordAdjustmentStore();
const isSubmitting = ref(false);
const $q = useQuasar();
const UserID = SessionStorage.getItem("auth-store");
const EmpID = router.currentRoute.value.params.empid;
const { openBlobUrl } = usePrintBlob();

const initialValue = {
  empid: EmpID,
  trdate: "",
  in1: "",
  out1: "",
  in2: "",
  out2: "",
  edit1in: "",
  edit1out: "",
  edit2in: "",
  edit2out: "",
  UserID: UserID,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Are you sure you want to save the details?",
  label: "Save",
});

const details = reactive(initialValue);

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await adjStore.saveAdjustment(formData);

    $q.notify({
      type: "positive",
      message: `${response?.data?.message}`,
    });

    if (response) {
      const adjustmentId = response?.data?.adjustment_id;
      const print = await adjStore.printAdjustment({
        adjno: adjustmentId,
      });

      openBlobUrl(
        print,
        `time_adjustment_form_${adjustmentId}`,
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
  return;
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
    <AdjustmentForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :submitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
