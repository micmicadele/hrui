<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useTimeScheduleStore } from "src/stores/Libraries/TimeSchedule/time-schedule-store";
import { useRouter } from "vue-router";
import TimeScheduleForm from "./TimeScheduleForm.vue";
import { useQuasar, SessionStorage } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";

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
  title: "Update Time Schedule?",
  label: "Save",
});

const details = reactive(initialValue);

const redirectToParent = () => {
  router.push({ name: "hr-route-time-schedule-dashboard" });
};

const getDetails = async () => {
  isSubmitting.value = true;
  const response = await timeSchedStore.getTimeSchedule(timeid);

  const { data } = response;

  if (data) {
    for (const key in details) {
      details[key] = data[key];
    }

    for (let key in details) {
      if (
        data.hasOwnProperty(key) &&
        (key.startsWith("timein") || key.startsWith("timeout"))
      ) {
        if (data[key] !== null) {
          details[key] = moment(data[key]).format("HH:mm");
        }
      }
    }

    details.NextDayLogOut = data.NextDayLogOut == 0 ? false : true;
    details.isFlexi = data.isFlexi == 0 ? false : true;
  }

  isSubmitting.value = false;
};

onMounted(async () => {
  isSubmitting.value = false;
  await getDetails();
});

const storeData = async () => {
  if (details.descript == "") {
    $q.notify({
      type: "negative",
      message: `Description is Required`,
    });

    return;
  }

  const formData = {
    ...details,
  };

  //add date to start to prevent default datetime from entering
  for (let prop in details) {
    if (
      details.hasOwnProperty(prop) &&
      (prop.startsWith("timein") || prop.startsWith("timeout"))
    ) {
      if (details[prop] !== null) {
        formData[prop] = "2024-01-01 " + details[prop];
      }
    }
  }

  //start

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
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
