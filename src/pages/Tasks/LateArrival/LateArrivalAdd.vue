<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { ref, reactive } from "vue";
import { redirect } from "./constants/route-names";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useRouter } from "vue-router";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import LateArrivalForm from "./LateArrivalForm.vue";

const $q = useQuasar();
const link = redirect();
const isSubmitting = ref(false);
const lvobotwfhStore = useLVOBOTWFHStore();
const route = useRouter();
const userid = SessionStorage.getItem("hr_emp_id");
const { openBlobUrl } = usePrintBlob();
const employee = route.currentRoute.value.params.empid;
const { notifyError, notifySuccess } = useAsyncAction();

const initialValues = {
  EmpId: employee,
  trdate: "",
  type: "LTCONSIDERATION",
  reason: "",
  UserID: userid,
};

const data = reactive(initialValues);

const saveDetails = async () => {
  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  try {
    const response = await lvobotwfhStore.saveManualFiling(formData);

    notifySuccess(response?.data?.message || "Details saved successfully!");

    link.dashboard_page();
  } catch (error) {
    notifyError(error, "Failed to save details. Please try again.");
  } finally {
    isSubmitting.value = false;
  }
  return;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Confirm Details and Save",
  label: "Save",
});

const checkFiling = () => {
  $q.dialog({
    dark: false,
    title: "Confirm",
    message:
      "This application will be reviewed before saving, would you like to proceed?",
    cancel: true,
    persistent: true,
  })
    .onOk(async () => {
      const formData = {
        ...data,
      };

      isSubmitting.value = true;

      try {
        await lvobotwfhStore.reviewManualFiling(formData);

        isSubmitting.value = false;
      } catch (error) {
        $q.notify({
          type: "negative",
          message: `${
            error?.response?.data?.message ||
            "Failed to check details. Please try again."
          }`,
        });
        isSubmitting.value = false;
        return;
      }

      dialog.show = true;
      dialog.action = saveDetails;
    })
    .onCancel(() => {
      $q.notify({
        type: "info",
        message: "Cancelled application.",
      });
    });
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

    <LateArrivalForm
      :data="data"
      :action="checkFiling"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>

  <LoadingComponent :isSubmitting="isSubmitting" />
</template>
