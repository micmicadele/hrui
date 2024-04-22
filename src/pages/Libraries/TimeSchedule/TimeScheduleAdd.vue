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

  timein1: null,
  timeout1: null,
  timein2: null,
  timeout2: null,
  //tuesday
  timeintue1: null,
  timeouttue1: null,
  timeintue2: null,
  timeouttue2: null,
  //wednesday
  timeinwed1: null,
  timeoutwed1: null,
  timeinwed2: null,
  timeoutwed2: null,
  //thursday
  timeinthu1: null,
  timeoutthu1: null,
  timeinthu2: null,
  timeoutthu2: null,
  //friday
  timeinfri1: null,
  timeoutfri1: null,
  timeinfri2: null,
  timeoutfri2: null,
  //saturday
  timeinsat1: null,
  timeoutsat1: null,
  timeinsat2: null,
  timeoutsat2: null,
  //sunday
  timeinsun1: null,
  timeoutsun1: null,
  timeinsun2: null,
  timeoutsun2: null,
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
  if (data.descript == "") {
    $q.notify({
      type: "negative",
      message: `Description is Required`,
    });

    return;
  }

  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  //add date to start to prevent default datetime from entering
  for (let key in data) {
    if (
      data.hasOwnProperty(key) &&
      (key.startsWith("timein") || key.startsWith("timeout"))
    ) {
      if (data[key] !== null) {
        formData[key] = "2024-01-01 " + data[key];
      }
    }
  }

  //start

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
