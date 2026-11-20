<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import WAIRForm from "./WAIRForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useWAIRStore } from "src/stores/Reports/WAIR/wair-store";
import { initialValue } from "./constants/initialval";

const pageLoaded = ref(false);
const $q = useQuasar();
const link = redirect();
const empid = SessionStorage.getItem("auth-store");
const wairStore = useWAIRStore();
const router = useRouter();
const id = router.currentRoute.value.params.id;

const dump_data = reactive(structuredClone(initialValue));
const details = reactive(structuredClone(initialValue));

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Do you want to update these details?",
  label: "Update",
});

const updateData = async () => {
  pageLoaded.value = false;

  const filteredData = Object.fromEntries(
    Object.entries(details).filter(([_, value]) => value !== null && value !== undefined && value !== "")
  );

  const formData = {
    ...filteredData,
    uid: id,
    updated_by: empid,
  };

  try {
    const response = await wairStore.saveWAIR(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    Object.assign(details, dump_data);

    link.dashboard_page();
  } catch (error) {

    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message ?? "Error updating WAIR details."}`,
    });
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  pageLoaded.value = false;

  try {
    const response = await wairStore.getWAIR(id);

    Object.assign(details, response);
    Object.assign(dump_data, structuredClone(response));
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message ?? "Error fetching WAIR details."}`,
    });
  }

  pageLoaded.value = true;
});
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn dense flat round color="primary" icon="arrow_back" class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page" />
      <PageTitle />
    </div>

    <WAIRForm :data="details" :action="updateData" :dialog="dialog" :submitting="pageLoaded" />
    <LoadingComponent :isSubmitting="!pageLoaded" />
  </PageWrapper>
</template>
