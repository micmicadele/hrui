<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import EnrollmentForm from "./EnrollmentForm.vue";
import EnrollmentComparison from "./EnrollmentComparison.vue";
import { normalizeEnrollment } from "./enrollment-data";
const previousDetails = ref(null);
const isUpdate = ref(false);
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const link = redirect();
const cfdStore = useCFDStore();
const $q = useQuasar();
const isLoading = ref(true);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const data = reactive({
  empId: "",
  employeeName: "",
  dateHired: "",
  position: "",
  branch: "",
  department: "",
  presentAddress: "",
  provincialAddress: "",
  hunit: "",
  hstreet: "",
  hlot: "",
  hbuilding: "",
  hsubd: "",
  hregion: "",
  hprovince: "",
  hcity: "",
  hbrgy: "",
  punit: "",
  pstreet: "",
  plot: "",
  pbuilding: "",
  psubd: "",
  pregion: "",
  pprovince: "",
  pcity: "",
  pbrgy: "",
  is_same: false,
  presentAddressPhoto: null,
  provincialAddressPhoto: null,
  addedBy: empid,
  approved: "",
  status: "",
  is_hr,
});

const dialog = reactive({
  show: false,
  action: null,
  icon: "visibility",
  title: "View Enrollment Request",
  label: "View",
});

const loadEnrollment = async () => {
  try {
    const response = await cfdStore.getEnrollment(route.params.id);
    Object.assign(data, normalizeEnrollment(response));
    isUpdate.value = response.request_type === "update";
    previousDetails.value = response.previous_details;
  } catch (error) {
    $q.notify({
      type: "negative",
      message:
        error.response?.data?.message ??
        error.response?.data?.error ??
        "Unable to load enrollment request.",
    });
    link.dashboard_page();
  } finally {
    isLoading.value = false;
  }
};

onMounted(loadEnrollment);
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

    <EnrollmentComparison v-if="!isLoading && isUpdate" :current="previousDetails" :proposed="data" />
    <EnrollmentForm
      v-if="!isLoading && !isUpdate"
      :data="data"
      :action="() => {}"
      :dialog="dialog"
      :submitting="false"
      readonly
    />

    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
