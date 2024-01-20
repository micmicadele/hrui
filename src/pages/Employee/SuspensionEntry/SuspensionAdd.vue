<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import SuspensionForm from "src/pages/Employee/SuspensionEntry/SuspensionForm.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";

const link = redirect();
const isSubmitting = ref(false);
const initialValues = {
  EmpID: "",
  ViolationID: "",
  SuspensionDates: [],
};

const data = reactive(initialValues);

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Suspension Dates?",
  label: "Save",
});
const storeData = async () => {
  console.log("bullshit");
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
    <SuspensionForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
