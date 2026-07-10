<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useHolidayProfilingStore } from "../../../stores/Libraries/Holiday/holiday-store";
import { useRouter } from "vue-router";
import HolidayForm from "./HolidayForm.vue";
import { useQuasar, SessionStorage } from "quasar";

const link = redirect();
const holidayStore = useHolidayProfilingStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");

const initialValue = {
  HolType: "",
  CalDesc: "",
  is_editing: false,
  CalDate: "",
  Branches: [],
  NonEgBranch: "",
  UserID: emp_id,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Holiday?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    holcode1: data.HolType == "Legal" ? 1 : 2,
    HolRate: data.HolType == "Legal" ? 2 : 1.3,
    ...data,
  };

  if (data.CalDate == "") {
    $q.notify({
      type: "negative",
      message: `Holiday Date is Required`,
    });

    return;
  }

  if (data.CalDesc == "") {
    $q.notify({
      type: "negative",
      message: `Holiday Name is Required`,
    });

    return;
  }

  if (data.HolType == "") {
    $q.notify({
      type: "negative",
      message: `Holiday Type is Required`,
    });

    return;
  }

  try {
    if (formData.NonEgBranch != "") {
      formData.Branches = [formData.NonEgBranch];
    }
    delete formData.NonEgBranch;

    const response = await holidayStore.saveHoliday(formData);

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
    <HolidayForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
