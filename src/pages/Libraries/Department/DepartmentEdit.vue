<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useDepartmentStore } from "../../../stores/Libraries/Department/department-store";
import DepartmentForm from "./DepartmentForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();

let initialValue = {
  DeptName: "",
  EGType: 0,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Department Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const departmentStore = useDepartmentStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const DeptID = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await departmentStore.getDepartment(DeptID);

  const { data } = response;

  if (data) {
    const { DeptName, EGType } = data;

    details.DeptName = DeptName;
    details.EGType = EGType == 1 ? 1 : 0;
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const redirectToParent = () => {
  router.push({
    name: "hr-route-department-dashboard",
  });
};

const update = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await departmentStore.updateDepartment(formData, DeptID);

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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <DepartmentForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
