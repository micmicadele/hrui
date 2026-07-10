<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref, watch } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useRouter } from "vue-router";
import ChartForm from "./ChartForm.vue";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";

const link = redirect();
const $q = useQuasar();
const router = useRouter();
const chartStore = useChartStore();
const isSubmitting = ref(false);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {
  org_name: "",
  Branches: "",
  Department: "",
  UserID: empid,
  rows: [],
  cols: [],
  head_uid: null,
  uniqueCols: [],
  is_hr: is_hr == 1 ? true : false,
};

const data = reactive(initialValue);

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  try {
    const response = await chartStore.saveOrganization(formData);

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

const getOrgChart = async () => {
  isSubmitting.value = true;

  const formData = {
    Branches: data.Branches,
    Department: data.Department,
  };

  try {
    const response = await chartStore.getOrganizationalChart(formData);

    data.rows = response.rows;
    data.cols = response.cols;

    // Get unique columns from the column array
    data.uniqueCols = Array.from(
      data.cols
        .reduce((map, col) => {
          if (!map.has(col.col)) {
            map.set(col.col, {
              col: col.col,
              img_visor: col.img_visor,
            });
          }
          return map;
        }, new Map())
        .values()
    );
  } catch (err) {
    $q.notify({
      type: "negative",
      message: `${err?.response?.data?.message || `An Error Occured`}`,
    });
  }

  isSubmitting.value = false;
};

watch(
  () => [data.Branches, data.Department], // Dependencies
  async ([newBranches, newDepartment], [oldBranches, oldDepartment]) => {
    // Check if any of the new values are non-empty
    if (oldBranches != newBranches) {
      data.Department = "";
    }

    if (newBranches != "" || newDepartment != "") {
      data.rows = [];
      data.cols = [];
      data.uniqueCols = [];
      await getOrgChart();
    }
  }
);

const dialog = reactive({
  show: false,
  action: storeData,
  icon: "save",
  title: "Save Organizational Chart?",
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
