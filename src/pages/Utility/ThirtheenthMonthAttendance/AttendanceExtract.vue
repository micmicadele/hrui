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
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const attendanceStore = useYearlyAttendanceStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const isLoading = ref(false);

const initialValue = {
  year: moment().format("YYYY"),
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

const extractDTR = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  isLoading.value = true;

  try {
    const response = await attendanceStore.extractDTR(formData);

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

    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
