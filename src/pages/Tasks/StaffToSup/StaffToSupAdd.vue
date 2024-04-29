<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useStaffToSupStore } from "src/stores/Tasks/StaffToSup/staff-to-sup-store";
import { useRouter } from "vue-router";
import StaffToSupForm from "./StaffToSupForm.vue";

const link = redirect();
const staffToSupStore = useStaffToSupStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");

const initialValue = {
  year: new Date().getFullYear(),
  period: "",
  date_posted: "",
  evaluators: null,
  evaluee: "",
  status: 0,
  evaluator: "",
  created_by: empid,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Staff to Supervisor Assessment?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-staff-to-supervisor-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;

  if (data.period == "") {
    $q.notify({
      type: "negative",
      message: `Period is required.`,
    });

    return;
  }

  if (data.evaluee == "") {
    $q.notify({
      type: "negative",
      message: `The 'Supervisor' field is required.`,
    });

    return;
  }

  if (data.evaluators == null && data.evaluators == undefined) {
    $q.notify({
      type: "negative",
      message: `Please select an Evaluator.`,
    });

    return;
  }

  let arr = data.evaluators.map((value) => value.EmpID);
  data.evaluator = arr.join(",");

  const formData = {
    evaluee: data.evaluee.EmpID,
    evaluators: data.evaluators,
    year: data.year,
    period: data.period,
    evaluator: data.evaluator,
    created_by: data.created_by,
    status: data.status,
  };

  try {
    const response = await staffToSupStore.saveStaffToSup(formData);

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
    <StaffToSupForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
