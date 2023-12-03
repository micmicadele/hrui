<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useTimeScheduleStore } from "src/stores/Libraries/TimeSchedule/time-schedule-store";
import TimeScheduleForm from "./TimeScheduleForm.vue";

const link = redirect();
const timeSchedStore = useTimeScheduleStore();
const isSubmitting = ref(false);
const router = useRouter();

const initialValue = {
  NextDayLogOut: false,
  isFlexi: false,
  timein1: "",
  timeout1: "",
  timein2: "",
  timeout2: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Time Schedule?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-time-schedule-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  return console.log(formData);

  try {
    const response = await timeSchedStore.saveTimeSchedule(formData);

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
    <TimeScheduleForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
