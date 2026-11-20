<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import ParentalLeaveSharingForm from "./ParentalLeaveSharingForm.vue";
import { useQuasar, SessionStorage } from "quasar";
import { useParentalLeaveSharingStore } from "src/stores/Tasks/ParentalLeaveSharing/parental-leave-sharing-store";
import moment from "moment";

const link = redirect();
const route = useRouter();
const parentalLeaveSharingStore = useParentalLeaveSharingStore();
const isSubmitting = ref(false);
const UserID = SessionStorage.getItem("auth-store");
const UniqueID = route.currentRoute.value.params.id;

const initialValue = {
  UniqueID: UniqueID,
  employee_id: "",
  employee_partner_id: "",
  leave_days_shared: 0,
  year: moment().format("YYYY"),
  status: 0,
  remarks: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save these details?",
  label: "Save",
});

const details = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...details,
    UserID: UserID,
  };

  try {
    const response = await parentalLeaveSharingStore.saveData(formData);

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

const fetchDetails = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
    UserID: UserID,
  };

  try {
    const response = await parentalLeaveSharingStore.showData(formData);

    const { data } = response;

    if (data) {
      details.employee_id = +data.employee_id;
      details.employee_partner_id = +data.employee_partner_id;
      details.leave_days_shared = data.leave_days_shared;
      details.year = data.year;
      details.remarks = data.remarks;
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });

    link.dashboard_page();
  }
  isSubmitting.value = false;
  return;
};

onMounted(() => {
  fetchDetails();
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
    <ParentalLeaveSharingForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
