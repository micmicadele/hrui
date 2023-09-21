<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useCOEStore } from "src/stores/Employee/COE/coe-store";
import { useRouter } from "vue-router";
import COEForm from "./COEForm.vue";
import moment from "moment";

const link = redirect();
const coeStore = useCOEStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {
  empId: is_hr == 0 ? empid : "",
  reason: "",
  type: "",
  status: 0,
  addedBy: empid,
  is_hr: is_hr == 0 ? false : true,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New COE?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-coe-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  if (data.reason == "") {
    $q.notify({
      type: "negative",
      message: `Reason is Required`,
    });

    return;
  }

  if (data.type == "") {
    $q.notify({
      type: "negative",
      message: `Type is Required`,
    });

    return;
  }

  if (data.empId == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate Employee.`,
    });

    return;
  }

  try {
    const response = await coeStore.saveCOE(formData);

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
    <COEForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
