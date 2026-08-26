<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref, onMounted } from "vue";
import ContractualsForm from "./ContractualsForm.vue";
import { useQuasar, SessionStorage } from "quasar";
import { useRouter } from "vue-router";
import { useContractualsStore } from "src/stores/Libraries/Contractuals/contractuals-store.js";
import moment from "moment";

const route = useRouter();
const link = redirect();
const contractualStore = useContractualsStore();
const isSubmitting = ref(false);
const UserID = SessionStorage.getItem("auth-store");
const ID = route.currentRoute.value.params.id;

const initialValue = {
  UserID: UserID,
  empid: ID,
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

const details = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...details,
    fullname: `${details.lastname}, ${details.firstname} ${details.middlename} ${details.suffix}`,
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

const fetchDetails = async () => {
  isSubmitting.value = true;
  try {
    const response = await contractualStore.getData(ID);

    const { data } = response;

    Object.assign(details, data);
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
    link.dashboard_page();
  }
  isSubmitting.value = false;
};

onMounted(fetchDetails);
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
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
