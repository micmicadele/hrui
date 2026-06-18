<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import DivisionForm from "./DivisionForm.vue";
import { useQuasar } from "quasar";
import { useDivisionStore } from "src/stores/Libraries/Division/division-store";

const link = redirect();
const divisionStore = useDivisionStore();
const isSubmitting = ref(false);

const initialValue = {
  BrCode: null,
  BrLoc: "",
  Add1: "",
  BusName: "",
  Company: "",
  Email: "",
  TIN: "",
  CellNum: "",
  Landline: "",
  BrAddress: "",
  BrName: "",
  report_details: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Division Details?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;
  const formData = {
    ...data,
    BranchID: data.BrCode,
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
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
    <DivisionForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
