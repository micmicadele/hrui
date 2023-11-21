<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import APEForm from "./APEForm.vue";
import { useAPEStore } from "../../../stores/Tasks/APE/ape-store";

const link = redirect();
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {
  id: "",
  empId: "",
  year: new Date().getFullYear(),
  clinical: "",
  medical: "",
  status: 0,
  dateApe: "",
  followUpClinical: "",
  followUpMedical: "",
  dateFollowUp: "",
  addedBy: "",
  is_hr: is_hr,
  action: "edit",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update APE Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const id = ref("");
const apeStore = useAPEStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();

const getDetails = async () => {
  id.value = router.currentRoute.value.params.id;
  const response = await apeStore.getAPEDetails(id.value);
  const { data } = response;

  if (data) {
    const {
      id,
      empId,
      year,
      clinical,
      medical,
      dateApe,
      dateFollowUp,
      addedBy,
      status,
      followUpClinical,
      followUpMedical,
    } = data;

    details.id = id;
    details.empId = empId;
    details.year = year;
    details.clinical = clinical;
    details.medical = medical;
    details.dateApe = dateApe;
    details.dateFollowUp = dateFollowUp;
    details.addedBy = addedBy;
    details.status = status;
    details.followUpClinical = followUpClinical;
    details.followUpMedical = followUpMedical;
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const redirectToParent = () => {
  router.push({ name: "hr-route-ape-result-dashboard" });
};

const update = async () => {
  isSubmitting.value = true;
  if (details.medical == "Class A" || details.followUpMedical == "Class A") {
    details.status = 1;
  } else if (
    details.medical == "Class B" ||
    details.followUpMedical == "Class B"
  ) {
    details.status = 1;
  }
  const formData = {
    ...details,
  };

  try {
    const response = await apeStore.updateAPE(formData, details.id);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    redirectToParent();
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

    <APEForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <q-inner-loading
    :showing="!pageLoaded"
    label="Please wait..."
    label-class="secondary"
    label-style="font-size: 1.1em"
  >
    <q-spinner-cube size="150px" color="indigo-14" />
  </q-inner-loading>
</template>
