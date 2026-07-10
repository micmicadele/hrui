<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import BranchAssignmentForm from "./BranchAssignmentForm.vue";
import { useBranchAssignmentStore } from "src/stores/Employee/BranchAssignment/branch-assignment-store";
import moment from "moment";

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
  is_editing: true,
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

const getDetails = async () => {
  isSubmitting.value = true;
  const response = await branchAssignment.get(uniqueid);

  const { data } = response;
  console.log(data);
  if (data) {
    const { EmpID, Division, From, To, Remarks } = data;

    details.EmpID = +EmpID;
    details.Division = Division;
    details.Remarks = Remarks;
    details.From = From ? moment(From).format("YYYY-MM-DD") : "";
    details.To = To ? moment(To).format("YYYY-MM-DD") : "";
  }

  isSubmitting.value = false;
};

const saveData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await branchAssignment.update(formData, uniqueid);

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
  await getDetails();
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
    <BranchAssignmentForm
      :data="details"
      :action="saveData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
