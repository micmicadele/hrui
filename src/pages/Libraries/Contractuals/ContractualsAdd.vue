<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import ContractualsForm from "./ContractualsForm.vue";
import { useQuasar, SessionStorage } from "quasar";
import { useContractualsStore } from "src/stores/Libraries/Contractuals/contractuals-store.js";
import moment from "moment";

const link = redirect();
const contractualStore = useContractualsStore();
const isSubmitting = ref(false);
const UserID = SessionStorage.getItem("auth-store");

const initialValue = {
  UserID: UserID,
  empid: null,
  fullname: "",
  added_on: moment().format("YYYY-MM-DD"),
  firstname: "",
  middlename: "",
  lastname: "",
  suffix: "",
  birthdate: "",
  contactnumber: "",
  email: "",
  address: "",
  type: "",
  timeschedule: "",
  required_hours: 0,
  allowance: 0,
  division: "",
  department: "",
  role: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Data?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
    fullname: `${data.lastname}, ${data.firstname} ${data.middlename} ${data.suffix}`,
  };

  try {
    const response = await contractualStore.saveData(formData);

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
    <ContractualsForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
