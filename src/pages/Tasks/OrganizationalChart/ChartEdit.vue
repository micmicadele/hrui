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
  uniqueCols: [],
  Branches: "",
  org_name: "",
  Department: "",
  UserID: empid,
  head_uid: org_id,
  is_hr: is_hr == 1 ? true : false,
};

const details = reactive(initialValue);

const getDetails = async () => {
  isSubmitting.value = true;
  try {
    const response = await chartStore.getOrganization(org_id);

    const { data } = response;

    if (data) {
      for (let key in data) {
        details[key] = data[key];
      }

      details["Branches"] = data["division"];
      // Get unique columns from the column array
      details.uniqueCols = Array.from(
        details.cols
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
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  isSubmitting.value = false;
};

const storeData = async () => {
  isSubmitting.value = true;

  try {
    const response = await chartStore.saveOrganization(details);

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

const dialog = reactive({
  show: false,
  action: storeData,
  icon: "save",
  title: "Save Organization Details?",
  label: "Save",
});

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
    <ChartForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
