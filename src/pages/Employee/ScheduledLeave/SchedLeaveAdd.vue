<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref, watch } from "vue";
import { useScheduledLeaveStore } from "src/stores/Employee/ScheduledLeave/sched-leave-store";
import { SessionStorage, useQuasar } from "quasar";
import SchedLeaveForm from "./SchedLeaveForm.vue";
import { getDate } from "./constants/hooks";
import moment from "moment";

const link = redirect();

const schedLeaveStore = useScheduledLeaveStore();
const emp_id = SessionStorage.getItem("auth-store");
const isSubmitting = ref(false);
const curr_year = new Date().getFullYear();

const initialValue = {
  schedule: [],
  nyear: curr_year,
  empID: emp_id,
  rest_days: "",
  DateHired: "",
  year_in_service: 0,
  minDate: getDate(curr_year, "min"),
  maxDate: getDate(curr_year, "max"),
  dates_with_events: [],
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Schedule?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const getEE = async () => {
  isSubmitting.value = true;
  try {
    const response = await schedLeaveStore.getEmployeeDetails(
      emp_id,
      data.nyear
    );

    const { data: details } = response;

    Object.assign(data, details);

    if (+details.year_in_service < 1) {
      let dateYear = moment(details.DateHired).add(1, "Y");
      data.minDate = moment(dateYear).format("YYYY/MM/DD");
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
    link.dashboard_page();
  }
  isSubmitting.value = false;
};

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  formData.schedule.forEach((sched) => {
    if (
      sched.leaveFrom == "" ||
      sched.leaveFrom == null ||
      sched.leaveTo == "" ||
      sched.leaveTo == null
    ) {
      isSubmitting.value = false;
      $q.notify({
        type: "negative",
        message: `Please fill in all required fields.`,
      });

      return;
    }

    let from = moment(sched.leaveFrom).format("YYYY/MM/DD");
    let to = moment(sched.leaveTo).format("YYYY/MM/DD");

    if (moment(to).isBefore(moment(from))) {
      isSubmitting.value = false;
      $q.notify({
        type: "negative",
        message: `Invalid date range, please double check.`,
      });
      return;
    }

    // if (sched.totalLeave <= 0) {
    //   loading.value = false;
    //   $q.notify({
    //     type: "negative",
    //     message: `Invalid leave dates, all days selected are not working days.`,
    //   });
    //   return;
    // }
  });

  try {
    const response = await schedLeaveStore.saveScheduledLeave(formData);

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
};

onMounted(async () => {
  await getEE();
});

watch(
  () => data.nyear,
  async (newVal, oldVal) => {
    if (newVal != oldVal) {
      await getEE();
    }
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
    <SchedLeaveForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
