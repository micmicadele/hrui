<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useHolidayProfilingStore } from "../../../stores/Libraries/Holiday/holiday-store";
import { useRouter } from "vue-router";
import HolidayForm from "./HolidayForm.vue";
import { useQuasar, SessionStorage } from "quasar";
import moment from "moment";

const link = redirect();
const holidayStore = useHolidayProfilingStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const $q = useQuasar();
const holiday_id = router.currentRoute.value.params.id;

const initialValue = {
  HCalID: holiday_id,
  HolType: "",
  CalDesc: "",
  CalDate: "",
  is_editing: true,
  Branches: [],
  NonEgBranch: "",
  UserID: emp_id,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Update Holiday?",
  label: "Save",
});

const details = reactive(initialValue);

const getDetails = async () => {
  const response = await holidayStore.getHoliday(holiday_id);

  const { data } = response;

  if (data) {
    const { HolType, CalDesc, CalDate, Branch } = data;

    details.HolType = HolType;
    details.CalDesc = CalDesc;
    details.Branches = [Branch];
    details.CalDate = moment(CalDate).format("YYYY-MM-DD");
  }

  isSubmitting.value = true;
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    holcode1: details.HolType == "Legal" ? 1 : 2,
    HolRate: details.HolType == "Legal" ? 2 : 1.3,
    Notes: "Edited by " + details.UserID,
    ...details,
  };

  if (details.CalDate == "") {
    $q.notify({
      type: "negative",
      message: `Holiday Date is Required`,
    });

    return;
  }

  if (details.CalDesc == "") {
    $q.notify({
      type: "negative",
      message: `Holiday Name is Required`,
    });

    return;
  }

  if (details.HolType == "") {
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
    delete formData.is_editing;
    delete formData.NonEgBranch;

    const response = await holidayStore.updateHoliday(formData, holiday_id);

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

onMounted(async () => {
  isSubmitting.value = false;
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
    <HolidayForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
