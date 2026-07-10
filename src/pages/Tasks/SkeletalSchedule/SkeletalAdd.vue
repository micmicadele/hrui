<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useSkeletalScheduleStore } from "src/stores/Tasks/SkeletalSchedule/skeletal-schedule-store";
import SkeletalForm from "./SkeletalForm.vue";
import { useRouter } from "vue-router";

const link = redirect();
const route = useRouter();
const skeletalStore = useSkeletalScheduleStore();
const isSubmitting = ref(false);
const empid = SessionStorage.getItem("auth-store");
const brcode = route.currentRoute.value.params.brcode;
const $q = useQuasar();

const initialValue = {
  headuid: "",
  BrCode: brcode,
  headuid: "",
  Holiday: "",
  HCalID: "",
  Holdate: "",
  Holtype: "",
  Noemp: 0,
  Noduty: 0,
  Percentduty: 0,
  Special: " ",
  Nointerment: 0,
  selectedEmployees: [],
  Nointermentnxt: 0,
  Nocremate: 0,
  Norent: 0,
  Prepby: empid,
  Notedid: "",
  Approveid: 350,
  Posted: 0,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Skeletal Schedule?",
  label: "Save",
});

const details = reactive(initialValue);

const storeData = async () => {
  if (details.selectedEmployees.length === 0) {
    $q.notify({
      type: "negative",
      message: `Please indicate Employees.`,
    });
    return;
  }

  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await skeletalStore.saveDetails(formData);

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
    <SkeletalForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
