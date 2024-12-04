<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useAttendanceStore } from "../../../stores/Utility/ExtractionOfAttendance/dtr-store";
import { useRouter } from "vue-router";
import { useQuasar, SessionStorage } from "quasar";
import AttendanceForm from "./AttendanceForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const attendanceStore = useAttendanceStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const isLoading = ref(false);

const initialValue = {
  pay_month: "",
  Branches: '',
  pay_year: new Date().getFullYear(),
  UserID: emp_id,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "send_and_archive",
  title: "Start Extraction?",
  label: "Extract",
});

const data = reactive(initialValue);

const $q = useQuasar();

const extractDTR = async () => {
  isSubmitting.value = true;
  const formData = {
    division: data.Branches,
    ...data,
  };

  if (data.pay_month == "") {
    $q.notify({
      type: "negative",
      message: `Pay Month is Required`,
    });

    return;
  }

  if (data.pay_year == "") {
    $q.notify({
      type: "negative",
      message: `Pay Year is Required`,
    });

    return;
  }

  if (data.Branches == "" || data.Branches == undefined) {
    await printTMANEReport(formData);

    return;
  }
  isLoading.value = true;
  try {
    const response = await attendanceStore.extractDTR(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    const monthlyResponse = await attendanceStore.printMonthlies(formData);

    const { responseURL: monthlyURL } = monthlyResponse?.request;

    // OPEN EXTRACTED
    window.open(monthlyURL, "monthlies_report", "status=1,toolbar=1,menubar=1");

    const semiResponse = await attendanceStore.printSemi(formData);

    const { responseURL: semiURL } = semiResponse?.request;
    // SEMI
    window.open(semiURL, "semi_monthlies_report", "status=1,toolbar=1,menubar=1");

    data.Branches = '';
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
  isLoading.value = false;
};

const printTMANEReport = async (formData) => {
  isSubmitting.value = true;
  isLoading.value = true;
  try {
    const response = await attendanceStore.printTMANEReport(formData);

    const { responseURL } = response?.request;

    window.open(responseURL, `tmane_report_${formData.pay_month}_${formData.pay_year}`, "status=1,toolbar=1,menubar=1");

  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  isSubmitting.value = false;
  isLoading.value = false;

};
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn dense flat round color="primary" icon="arrow_back" class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page" />
      <PageTitle />
    </div>
    <AttendanceForm :data="data" :action="extractDTR" :dialog="dialog" :isSubmitting="isSubmitting" />

    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
