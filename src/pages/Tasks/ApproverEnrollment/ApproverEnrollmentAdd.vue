<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, watch, ref, onMounted } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useRouter } from "vue-router";
import { useApproverStore } from "src/stores/Tasks/ApproverEnrollment/approver-enrollment-store";
import ApproverEnrollmentForm from "./ApproverEnrollmentForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const approverEnrollment = useApproverStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");

const initialValue = {
  EmpId: +empid,
  Supervisor: 0,
  Manager: 0,
  Executive1: 0,
  Executive2: 0,
  Executive3: 0,
  UserID: empid,
  CategDesc: "",
  PWord: "123456",
  nPort: "50001",
  Enrolled: 1,
  Area: 1,
  states: {
    supervisor: false,
    manager: false,
    executive1: false,
    executive2: false,
    executive3: false,
  },
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Approver Details?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  try {
    const response = await approverEnrollment.saveApprovers(formData, empid);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
};

const getApproverDetails = async () => {
  isSubmitting.value = true;

  const response = await approverEnrollment.getApprovers(data.EmpId, empid);
  console.log(response);
  const { data: details } = response;

  if (details) {
    const {
      EmpId,
      Manager,
      Supervisor,
      Executive1,
      Executive2,
      Executive3,
      CategDesc,
      states,
    } = details;

    data.Executive1 = +Executive1;
    data.Executive2 = +Executive2;
    data.Executive3 = +Executive3;
    data.Manager = +Manager;
    data.Supervisor = +Supervisor;
    data.CategDesc = CategDesc;
  }

  isSubmitting.value = false;
};

watch(
  () => data.EmpId,
  async (newVal, oldVal) => {
    if (!newVal) {
      return;
    }

    if (newVal != "" && newVal != oldVal) {
      await getApproverDetails();
    }
  }
);

onMounted(async () => {
  //
  await getApproverDetails();
});
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <PageTitle />
    </div>
    <ApproverEnrollmentForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />

    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
