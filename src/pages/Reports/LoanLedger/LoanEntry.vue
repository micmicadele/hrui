<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import LoanForm from "./LoanForm.vue";
import { useLoanLedgerStore } from "src/stores/Reports/LoanLedger/loan-ledger-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useRouter } from "vue-router";

const link = redirect();
const router = useRouter();
const loanLedgerStore = useLoanLedgerStore();
const isSubmitting = ref(false);
const $q = useQuasar();
const UserID = SessionStorage.getItem("auth-store");
const EmpID = router.currentRoute.value.params.empid;

const initialValue = {
  EmpID: EmpID,
  Employee: +EmpID,
  LDate: "",
  LTypeID: null,
  LSubID: null,
  LoanAmt: null,
  Terms: null,
  LoanDue: 0,
  FirstDueDate: "",
  LoanBal: null,
  RefNo: null,
  firstChange: false,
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
    IntBal: details.LoanBal,
  };

  try {
    const response = await loanLedgerStore.saveLoan(formData);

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
    <LoanForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :submitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
