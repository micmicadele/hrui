<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import LoanForm from "./AdjustmentForm.vue";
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
const LoanID = router.currentRoute.value.params.loanid;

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
  firstChange: true,
  RefNo: null,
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
  const response = await loanLedgerStore.fetchLoan({
    LoanID: LoanID,
    EmpID: EmpID,
  });

  const { data } = response;

  for (let key in data) {
    details[key] = data[key];

    details.EmpID = +data.EmpID;
    details.LTypeID = +data.LTypeID;
    details.LSubID = +data.LSubID;
  }
};

const updateData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await loanLedgerStore.updateLoan(formData, LoanID);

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
  isSubmitting.value = true;
  await getDetails();

  isSubmitting.value = false;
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
    <LoanForm
      :data="details"
      :action="updateData"
      :dialog="dialog"
      :submitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
