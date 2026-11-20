<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import ParentalLeaveSharingForm from "./ParentalLeaveSharingForm.vue";
import { useQuasar, SessionStorage } from "quasar";
import { useParentalLeaveSharingStore } from "src/stores/Tasks/ParentalLeaveSharing/parental-leave-sharing-store";
import moment from "moment";

const link = redirect();
const parentalLeaveSharingStore = useParentalLeaveSharingStore();
const isSubmitting = ref(false);
const UserID = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {
  UniqueID: null,
  employee_id: is_hr ? "" : UserID,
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

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  console.log(data);
  isSubmitting.value = true;
  const formData = {
    ...data,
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
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
