<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useAttendanceStore } from "../../../stores/Utility/ExtractionOfAttendance/dtr-store";
import { useRouter } from "vue-router";
import { useQuasar, SessionStorage } from "quasar";
import AttendanceForm from "./AttendanceForm.vue";
import loadingGif from "../../../assets/snail_loading.gif";

const link = redirect();
const attendanceStore = useAttendanceStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const isLoading = ref(false);

const initialValue = {
  pay_month: "",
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

const redirectToParent = () => {
  router.push({ name: "hr-route-attendance-summary-dashboard" });
};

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
    $q.notify({
      type: "negative",
      message: `Branch is Required`,
    });

    return;
  }
  isLoading.value = true;
  try {
    const response = await attendanceStore.extractDTR(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    // OPEN EXTRACTED
    // MONTHLIES
    window.open(
      `http://172.28.1.2/payroll/hrmd_summary_of_attendance_printingv2.php?pay_month=${formData.pay_month}&pay_year=${formData.pay_year}&division=${formData.division}`,
      "w1",
      "status=1,toolbar=1,menubar=1"
    );
    // SEMI
    window.open(
      `http://172.28.1.2/payroll/hrmd_summary_of_attendance_printingv2semi.php?pay_month=${formData.pay_month}&pay_year=${formData.pay_year}&division=${formData.division}`,
      "w2",
      "status=1,toolbar=1,menubar=1"
    );

    redirectToParent();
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
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />

    <q-inner-loading :showing="isLoading">
      <q-img
        :src="loadingGif"
        style="height: 150px; max-width: 150px"
        fit="scale-down"
      />
    </q-inner-loading>
  </PageWrapper>
</template>
