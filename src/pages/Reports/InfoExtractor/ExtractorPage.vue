<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { redirect } from "./constants/route-names";
import { useInfoExtractor } from "../../../stores/Reports/InfoExtractor/info-extractor-store";
import ExtractorForm from "./ExtractorForm.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";

const $q = useQuasar();
const isSubmitting = ref(false);
const empid = SessionStorage.getItem("auth-store");
const extractorStore = useInfoExtractor();
const initialValues = {
  EmpID: empid,
};

const data = reactive(initialValues);

const dialog = reactive({
  show: false,
  action: null,
  icon: "running_with_errors",
  title: "Extract Data ?",
  label: "Extract",
});

const extractData = async () => {
  isSubmitting.value = true;

  if (data.Branches == "") {
    $q.notify({
      type: "negative",
      message: `Division is required.`,
    });

    return;
  }

  const formData = {
    ...data,
  };

  try {
    const response = await extractorStore.getInformation(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    exportDataToCSV(
      response.data.data,
      "Employees Information for " + data.Branches
    );
    data.Branches = "";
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
    <PageTitle />
    <ExtractorForm
      :data="data"
      :action="extractData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
