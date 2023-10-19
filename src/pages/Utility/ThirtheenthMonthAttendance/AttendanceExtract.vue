<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useYearlyAttendanceStore } from "../../../stores/Utility/ExtractionOfYearlyAttendance/yearly-dtr-store";
import { useRouter } from "vue-router";
import { useQuasar, SessionStorage } from "quasar";
import AttendanceForm from "./AttendanceForm.vue";
import loadingGif from "../../../assets/snail_loading.gif";
import moment from "moment";

const link = redirect();
const attendanceStore = useYearlyAttendanceStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const isLoading = ref(false);

const initialValue = {
  pay_from: moment().format("YYYY/MM/DD"),
  pay_to: moment().format("YYYY/MM/DD"),
  PayFreq: "",
  updated_by: emp_id,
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
  router.push({ name: "hr-route-attendance-yearly-summary-dashboard" });
};

const extractDTR = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  if (data.pay_from == "") {
    $q.notify({
      type: "negative",
      message: `Pay From is Required`,
    });

    return;
  }

  if (data.pay_to == "") {
    $q.notify({
      type: "negative",
      message: `Pay To is Required`,
    });

    return;
  }

  if (data.pay_freq == "") {
    $q.notify({
      type: "negative",
      message: `Pay Frequency is Required`,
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
        v-if="emp_id == 1347"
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
