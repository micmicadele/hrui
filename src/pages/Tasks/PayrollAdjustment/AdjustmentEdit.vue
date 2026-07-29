<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import AdjustmentForm from "./AdjustmentForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useRouter } from "vue-router";
import { usePayrollAdjustmentStore } from "src/stores/Tasks/PayrollAdjustment/payroll-adj-store";

const link = redirect();
const router = useRouter();
const adjStore = usePayrollAdjustmentStore();
const isSubmitting = ref(false);
const $q = useQuasar();
const UserID = SessionStorage.getItem("auth-store");
const EmpID = router.currentRoute.value.params.empid;
const AdjustmentID = router.currentRoute.value.params.adjid;

const initialValue = {
  empid: EmpID,
  Employee: +EmpID,
  firstChange: false,
  otno: null,
  adjustment: null,
  adjdate: "",
  particular: 0,
  type: "",
  is_deduction: false,
  forwardto: 350,
  otdetails: " ",
  pay_period: "",
  month: "",
  year: "",
  payfreq: "",
  remarks: "",
  status: 2,
  computed_amt: 0,
  amt: 0,
  excess_amt: 0,
  UserID: UserID,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Are you sure you want to update the details?",
  label: "Save",
});

const details = reactive(initialValue);

const getDetails = async () => {
  const response = await adjStore.getAdjustmentRequest(AdjustmentID);

  const { data } = response;

  Object.assign(details, data);
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
    amt: (
      parseFloat(details.computed_amt) + parseFloat(details.excess_amt)
    ).toFixed(4),
    min: details.type == "min" ? details.particular : 0,
    day: details.type == "day" ? details.particular : 0,
  };

  try {
    const response = await adjStore.updateAdjustment(formData, AdjustmentID);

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

onMounted(async () => {
  await getDetails();
});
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
