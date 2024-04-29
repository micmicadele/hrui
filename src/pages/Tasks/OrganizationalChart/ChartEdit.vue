<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useRouter } from "vue-router";
import ChartForm from "./ChartForm.vue";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";

const link = redirect();
const router = useRouter();
const $q = useQuasar();
const chartStore = useChartStore();
const isSubmitting = ref(false);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const org_id = router.currentRoute.value.params.id;

const initialValue = {
  rows: [],
  cols: [],
  division: "",
  org_name: "",
  Department: "",
  UserID: empid,
  is_hr: is_hr == 1 ? true : false,
};

const redirectToParent = () => {
  router.push({ name: "hr-route-organizational-chart-dashboard" });
};

const details = reactive(initialValue);

const getDetails = async () => {
  const response = await chartStore.getOrganization(org_id);

  const { data } = response;

  if (data) {
    for (let key in data) {
      details[key] = data[key];
    }
  }

  isSubmitting.value = false;
};

onMounted(async () => {
  await getDetails();
});

const storeData = async () => {
  isSubmitting.value = true;

  try {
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

const dialog = reactive({
  show: false,
  action: storeData,
  icon: "save",
  title: "Save Organization Details?",
  label: "Save",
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
    <ChartForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
