<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useAttendanceStore } from "../../../stores/Utility/ExtractionOfAttendance/dtr-store";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import AttendanceForm from "./AttendanceForm.vue";

const link = redirect();
const attendanceStore = useAttendanceStore();
const isSubmitting = ref(false);
const router = useRouter();

const initialValue = {
  HolType: "",
  CalDesc: "",
  CalDate: "",
  UserID: "1347",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Holiday?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-holiday-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    holcode1: data.HolType == "Legal" ? 2 : 1,
    HolRate: data.HolType == "Legal" ? 2 : 1.3,
    ...data,
  };

  try {
    const response = await attendanceStore.saveHoliday(formData);
    console.log(response);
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
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
