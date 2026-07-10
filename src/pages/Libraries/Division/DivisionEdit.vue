<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import DivisionForm from "./DivisionForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useDivisionStore } from "src/stores/Libraries/Division/division-store";

const link = redirect();

let initialValue = {
  BrCode: "",
  BrLoc: "",
  Add1: "",
  BusName: "",
  Company: "",
  Email: "",
  TIN: "",
  CellNum: "",
  Landline: "",
  BrAddress: "",
  BranchID: "",
  BrName: "",
  report_details: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Division Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const divisionStore = useDivisionStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const BrCode = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await divisionStore.getDivision(BrCode);

  const { data } = response;

  if (data) {
    for (const key in data) {
      details[key] = data[key];
    }
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const update = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await divisionStore.saveDivision(formData);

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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <DivisionForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
