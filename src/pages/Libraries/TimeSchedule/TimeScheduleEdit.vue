<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useTimeScheduleStore } from "src/stores/Libraries/TimeSchedule/time-schedule-store";
import { useRouter } from "vue-router";
import TimeScheduleForm from "./TimeScheduleForm.vue";
import { useQuasar, SessionStorage } from "quasar";

const link = redirect();
const timeSchedStore = useTimeScheduleStore();
const isSubmitting = ref(false);
const router = useRouter();
const $q = useQuasar();
const timeid = router.currentRoute.value.params.id;

const initialValue = {
  NextDayLogOut: false,
  isFlexi: false,
  descript: "",
  remarks: "",
  timein1: "",
  timeout1: "",
  timein2: "",
  timeout2: "",
  //tuesday
  timeintue1: "",
  timeouttue1: "",
  timeintue2: "",
  timeouttue2: "",
  //wednesday
  timeinwed1: "",
  timeoutwed1: "",
  timeinwed2: "",
  timeoutwed2: "",
  //thursday
  timeinthu1: "",
  timeoutthu1: "",
  timeinthu2: "",
  timeoutthu2: "",
  //friday
  timeinfri1: "",
  timeoutfri1: "",
  timeinfri2: "",
  timeoutfri2: "",
  //saturday
  timeinsat1: "",
  timeoutsat1: "",
  timeinsat2: "",
  timeoutsat2: "",
  //sunday
  timeinsun1: "",
  timeoutsun1: "",
  timeinsun2: "",
  timeoutsun2: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Update Time Schedule?",
  label: "Save",
});

const details = reactive(initialValue);

const redirectToParent = () => {
  router.push({ name: "hr-route-time-schedule-dashboard" });
};

const getDetails = async () => {
  const response = await timeSchedStore.getTimeSchedule(timeid);

  const { data } = response;

  if (data) {
    for (const key in details) {
      details[key] = data[key];
    }
  }

  isSubmitting.value = true;
};

onMounted(async () => {
  isSubmitting.value = false;
  await getDetails();
});

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  if (details.descript == "") {
    $q.notify({
      type: "negative",
      message: `Description is Required`,
    });

    return;
  }

  try {
    const response = await timeSchedStore.updateTimeSchedule(formData, timeid);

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
