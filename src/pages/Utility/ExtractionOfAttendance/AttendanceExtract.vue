<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref, watch } from "vue";
import { useAttendanceStore } from "../../../stores/Utility/ExtractionOfAttendance/dtr-store";
import { useRouter } from "vue-router";
import { useQuasar, SessionStorage } from "quasar";
import AttendanceForm from "./AttendanceForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { request_columns } from "./constants/columns";
import CardContainer from "src/components/CardContainer.vue";

const link = redirect();
const attendanceStore = useAttendanceStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const rows = ref([]);

const initialValue = {
  pay_month: "",
  Branches: "",
  pay_freq: "",
  pay_year: new Date().getFullYear(),
  UserID: emp_id,
};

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

  if (data.pay_freq == "") {
    $q.notify({
      type: "negative",
      message: `Pay Frequency is Required`,
    });

    return;
  }
  try {
    const response = await attendanceStore.extractDTR(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    const responseAttendance = await attendanceStore.printAttendanceSummary(
      formData
    );

    const { responseURL } = responseAttendance?.request;

    // OPEN EXTRACTED
    window.open(
      responseURL,
      `${formData.pay_freq}_attendance_report`,
      "status=1,toolbar=1,menubar=1"
    );

    data.Branches = "";
    data.pay_freq = "";
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
};

const printTMANEReport = async (formData) => {
  isSubmitting.value = true;
  try {
    const response = await attendanceStore.printTMANEReport(formData);

    window.open(
      response,
      `tmane_report_${formData.pay_month}_${formData.pay_year}`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error.response.data.message || "Error generating TMANE report."
      }`,
    });
  }

  isSubmitting.value = false;
};

const requestRefinalization = async () => {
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
    isSubmitting.value = false;
    return;
  }

  if (data.pay_year == "") {
    $q.notify({
      type: "negative",
      message: `Pay Year is Required`,
    });
    isSubmitting.value = false;
    return;
  }
  if (data.Branches == "" || data.Branches == undefined) {
    $q.notify({
      type: "negative",
      message: `Division is Required`,
    });
    isSubmitting.value = false;
    return;
  }

  if (data.pay_freq == "") {
    $q.notify({
      type: "negative",
      message: `Pay Frequency is Required`,
    });
    isSubmitting.value = false;
    return;
  }

  try {
    const response = await attendanceStore.requestForRefinalization(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
    rows.value = await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  isSubmitting.value = false;
};

const getDetails = async () => {
  const response = await attendanceStore.getRequests({
    pay_month: data.pay_month,
    pay_year: data.pay_year,
  });

  return response;
};

watch(
  () => data.pay_month,
  async (newVal, oldVal) => {
    rows.value = await getDetails();
  }
);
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
    <AttendanceForm
      :data="data"
      :action="extractDTR"
      :reFinalize="requestRefinalization"
      :isSubmitting="isSubmitting"
    />

    <CardContainer v-if="rows?.length > 0">
      <q-table
        title="Refinalization requests"
        :dense="$q.screen.lt.md"
        :rows="rows"
        :columns="request_columns"
        row-key="id"
        :loading="loading"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records Available."
      >
      </q-table>
    </CardContainer>
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
