<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import DepartmentForm from "./DepartmentForm.vue";
import { useQuasar } from "quasar";
import { useDepartmentStore } from "src/stores/Libraries/Department/department-store";

const link = redirect();
const departmentStore = useDepartmentStore();
const isSubmitting = ref(false);
const router = useRouter();

const initialValue = {
  DeptName: "",
  EGType: 0,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Department?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-department-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
  };

  try {
    const response = await departmentStore.saveDepartment(formData);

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
    <DepartmentForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
