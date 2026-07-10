<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import StaffSchedulingForm from "./StaffSchedulingForm.vue";
import { useStaffSchedStore } from "src/stores/Tasks/StaffScheduling/staff-scheduling-store";
import AffectedEmployees from "src/components/CustomDialogs/AffectedEmployees.vue";

const link = redirect();
const $q = useQuasar();
const staffSchedStore = useStaffSchedStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const staff_sched_id = router.currentRoute.value.params.id;

const initialValue = {
  Employees: [],
  Branches: "",
  PayFreq: "",
  period_from: "",
  period_to: "",
  staff: [],
  UserID: empid,
  is_hr: is_hr,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save this schedule?",
  label: "Save",
});

const data = reactive(initialValue);

const affected = reactive({
  show: false,
  rows: [],
});

const fetchData = async () => {
  isSubmitting.value = true;
  try {
    const response = await staffSchedStore.getStaffSched(staff_sched_id);
    let staff = [];
    let ee = [];

    data.Branches = response.data.division;
    data.period_from = response.data.period_from;
    data.period_to = response.data.period_to;
    data.PayFreq = response.data.payfreq;

    response.data.body.forEach((item) => {
      staff = [...staff, { ...item }]; // Reassign to trigger reactivity
      ee = [...ee, +item.EmpID];
    });

    data.staff = staff;
    data.Employees = ee;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data.message || "An Error Occured"}`,
    });
  }
  isSubmitting.value = false;
  return;
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  const valid = validate();

  if (valid) {
    $q.notify({
      type: "negative",
      message: `${valid.message}`,
    });

    isSubmitting.value = false;
    return;
  }

  try {
    const response = await staffSchedStore.updateStaffSched(
      formData,
      staff_sched_id
    );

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
    affected.rows = error.response?.data?.data;
    affected.show = true;
  }
  isSubmitting.value = false;
};

const validate = () => {
  if (data.Branches == "") {
    return { message: "Please indicate branch." };
  }

  if (data.period_from == "" || data.period_to == "") {
    return { message: "Please complete date period." };
  }

  for (const sched of data.staff) {
    if (sched.in1 === "") {
      return { message: "Please complete all the required details." };
    }

    if (sched.in1 !== "" && sched.out1 === "") {
      return { message: "Please complete all the required details." };
    }

    if (sched.in2 !== "" && sched.out2 === "") {
      return { message: "Please complete all the required details." };
    }

    if (sched.rest_days.length !== +sched.no_of_rd_days) {
      return { message: "Please indicate all rest days." };
    }
  }

  return;
};

onMounted(async () => {
  await fetchData();
});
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
    <StaffSchedulingForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <AffectedEmployees :data="affected" />
  </PageWrapper>
</template>
