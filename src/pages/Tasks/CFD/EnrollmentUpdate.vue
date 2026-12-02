<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { SessionStorage, useQuasar } from "quasar";
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import EnrollmentForm from "./EnrollmentForm.vue";
import { normalizeEnrollment } from "./enrollment-data";
import { checkTypeOf } from "src/hooks/dataUtility";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";

import { appendAddressPhotos } from "./enrollment-photos";

const route = useRoute();
const router = useRouter();
const $q = useQuasar();
const store = useCFDStore();
const loading = ref(true);
const submitting = ref(false);
const data = reactive({});
const dialog = reactive({ show: false, action: null, icon: "send", title: "Submit address / home photos update for approval?", label: "Submit for Approval" });
const back = () => router.push({ name: "hr-route-calamity-fund-dashboard" });
const photoFields = ["presentAddressPhoto", "provincialAddressPhoto"];
const submit = async () => {
  if (submitting.value) return;
  submitting.value = true;
  try {
    const payload = new FormData();
    payload.append("empId", data.empId);
    for (const field of ["presentAddress", "provincialAddress", "hunit", "hstreet", "hlot", "hbuilding", "hsubd", "hregion", "hprovince", "hcity", "hbrgy", "punit", "pstreet", "plot", "pbuilding", "psubd", "pregion", "pprovince", "pcity", "pbrgy"]) {
      payload.append(field, checkTypeOf(data[field]) ?? "");
    }
    for (const field of photoFields) {
      appendAddressPhotos(payload, field, data[field]);
    }
    payload.append("addedBy", SessionStorage.getItem("auth-store"));
    const response = await store.submitEnrollmentUpdate(payload);
    $q.notify({ type: "positive", message: response.data.message });
    back();
  } catch (error) {
    $q.notify({ type: "negative", message: error.response?.data?.message || "Unable to submit update request." });
  } finally {
    submitting.value = false;
  }
};
onMounted(async () => {
  try {
    const empid = Number(route.params.empid);
    const isHr = [true, 1, "1", "true"].includes(SessionStorage.getItem("is_hr"));
    if (!isHr && empid !== Number(SessionStorage.getItem("auth-store"))) throw new Error("You can only update your own details.");
    const current = await store.getCurrentEnrollment(empid);
    if (Number(current.BSalary) <= 0) throw new Error("Only enrolled employees can submit an update.");
    if (current.has_pending_request) throw new Error("You already have a pending request. Please wait for approval or cancel it first.");
    Object.assign(data, normalizeEnrollment(current), { is_hr: 0 });
    loading.value = false;
  } catch (error) {
    $q.notify({ type: "negative", message: error.response?.data?.message || error.message });
    back();
  }
});
</script>

<template>
  <PageWrapper>
    <div class="row items-center no-wrap q-gutter-x-sm">
      <q-btn
        flat
        dense
        icon="arrow_back"
        class="enrollment-back-button"
        aria-label="Back to Calamity Fund"
        @click="back"
      />
      <PageTitle />
    </div>
    <q-banner class="bg-blue-1 q-mb-md">Your membership stays enrolled. Changes take effect after the enrollment approval process is completed.</q-banner>
    <EnrollmentForm v-if="!loading" :data="data" :action="submit" :dialog="dialog" :submitting="submitting" prefilled />
    <LoadingComponent :isSubmitting="loading || submitting" />
  </PageWrapper>
</template>

<style scoped>
.enrollment-back-button {
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  border-radius: 6px;
}
</style>
