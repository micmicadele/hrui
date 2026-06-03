<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import LedgerForm from "./LedgerForm.vue";
import { useLeaveLedgerStore } from "src/stores/Reports/LeaveLedger/leave-ledger-store";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import LoadingComponent from "src/components/LoadingComponent.vue";
import CardContainer from "src/components/CardContainer.vue";
import ExtractionForm from "./ExtractionForm.vue";

const link = redirect();
const ledgerStore = useLeaveLedgerStore();
const isSubmitting = ref(false);
const radioSelection = ref("Ledger");
const user = SessionStorage.getItem("auth-store");

const dialog = reactive({
  show: false,
  action: null,
  icon: "download_for_offline",
  title: "Extract Data?",
  label: "Extract",
});

const details = reactive({
  Branches: null,
  pay_freq: "Monthly",
  year: new Date().getFullYear(),
  type: 1,
});

const extraction_details = reactive({
  Branches: null,
  employment_status: "Active",
  from: "",
  to: "",
  pay_freq: "Monthly",
  type: "",
});

const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
    UserID: user,
  };

  try {
    const response = await ledgerStore.extractLeave(formData, formData.type);

    const { data } = response;
    console.log(data);
    exportDataToCSV(
      data,
      (formData.type == 1 ? "NEW-EMPLOYEES" : "ALL-EMPLOYEES") +
        `${formData.pay_freq}-${
          formData.Branches ?? "ALL_BRANCHES"
        }-LEAVE-CREDITS-EXCEL-FOR-YEAR` +
        formData.year
    );
    $q.notify({
      type: "positive",
      message: `Downloading excel file please wait...`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error}`,
    });
  }
  isSubmitting.value = false;
};

//
const generateLeaveInformation = async () => {
  isSubmitting.value = true;

  const formData = {
    ...extraction_details,
    UserID: user,
  };

  try {
    const response = await ledgerStore.generateLeaveDetails(
      formData,
      extraction_details.type
    );

    const { data } = response;
    exportDataToCSV(
      data,
      `${extraction_details.type}_paid_leave_excel
       `
    );

    $q.notify({
      type: "positive",
      message: `Downloading excel file please wait...`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error}`,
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
    <CardContainer>
      <q-radio
        v-model="radioSelection"
        val="Ledger"
        label="Ledger Extraction"
      />
      <q-radio
        v-model="radioSelection"
        val="Paid"
        label="Paid Leave Extraction"
      />
    </CardContainer>
    <ExtractionForm
      v-if="radioSelection == 'Paid'"
      :data="extraction_details"
      :action="generateLeaveInformation"
      :isSubmitting="isSubmitting"
    />

    <LedgerForm
      v-if="radioSelection == 'Ledger'"
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="isSubmitting" />
</template>
