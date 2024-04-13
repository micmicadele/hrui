<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import BranchAssignmentForm from "./BranchAssignmentForm.vue";
import { useBranchAssignmentStore } from "src/stores/Employee/BranchAssignment/branch-assignment-store";

const link = redirect();
const branchAssignment = useBranchAssignmentStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");
const uniqueid = router.currentRoute.value.params.id;

const initialValue = {
  EmpID: "",
  Division: "",
  From: "",
  To: "",
  Remarks: "",
  status: 0,
  UserID: empid,
  id: uniqueid,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Update temporary branch assignment?",
  label: "Save",
});

const details = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-temporary-branch-dashboard" });
};

const getDetails = async () => {
  const response = await branchAssignment.get(uniqueid);

  const { data } = response;

  if (data) {
    const { EmpID, Division, From, To, Remarks } = data;

    details.EmpID = EmpID;
    details.Division = Division;
    details.Remarks = Remarks;
    details.From = moment(From).format("YYYY-MM-DD");
    details.To = moment(To).format("YYYY-MM-DD");
  }

  isSubmitting.value = true;
};

onMounted(async () => {
  isSubmitting.value = false;
  await getDetails();
});

const saveData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  try {
    const response = await branchAssignment.update(formData, uniqueid);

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
      :action="saveData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
