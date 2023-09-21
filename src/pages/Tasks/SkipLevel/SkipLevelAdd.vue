<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useSkipLevelStore } from "src/stores/Tasks/SkipLevel/skip-level-store";
import { useRouter } from "vue-router";
import SkipLevelForm from "./SkipLevelForm.vue";

const link = redirect();
const skipLevelStore = useSkipLevelStore();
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
  title: "Save New Skip Level Assessment?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = () => {
  router.push({ name: "hr-route-skip-level-dashboard" });
};

const storeData = async () => {
  isSubmitting.value = true;

  let arr = data.evaluators.map((value) => value.EmpID);
  data.evaluator = arr.join(",");

  const formData = {
    evaluee: data.evaluee.EmpID,
    evaluators: data.evaluators,
    year: data.year,
    period: data.period,
    evaluator: data.evaluator,
    created_by: data.created_by,
  };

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
      message: `The 'Manager' field is required.`,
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

  try {
    const response = await skipLevelStore.saveSkipLevel(formData);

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
    <SkipLevelForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
