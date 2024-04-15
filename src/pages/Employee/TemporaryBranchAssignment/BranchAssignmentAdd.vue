<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import BranchAssignmentForm from "./BranchAssignmentForm.vue";
import { useBranchAssignmentStore } from "src/stores/Employee/BranchAssignment/branch-assignment-store";

const link = redirect();
const branchAssignment = useBranchAssignmentStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");

const initialValue = {
  EmpID: "",
  Division: "",
  From: "",
  To: "",
  Remarks: "",
  status: 0,
  UserID: empid,
  is_editing: false,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save temporary branch assignment?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-temporary-branch-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;

  if (data.EmpID == "") {
    $q.notify({
      type: "negative",
      message: `Employee is required.`,
    });

    return;
  }

  const formData = {
    ...data,
  };

  try {
    const response = await branchAssignment.save(formData);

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
    <BranchAssignmentForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
