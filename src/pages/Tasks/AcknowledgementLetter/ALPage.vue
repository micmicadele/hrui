<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { ref, reactive } from "vue";
import ALForm from "./ALForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const isSubmitting = ref(false);

const initialValue = {
  empId: "",
  type: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "print",
  title: "Print Clearance Forms?",
  label: "Print",
});

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  if (data.empId == "") {
    $q.notify({
      type: "negative",
      message: `Please choose an employee!`,
    });
    return;
  }

  if (data.type == "") {
    $q.notify({
      type: "negative",
      message: `Please choose a language!`,
    });
    return;
  }

  isSubmitting.value = true;

  try {
    window.open(
      `http://172.28.1.16:8181/hr-rest-api/print/generate-acknowledgement-letter/${data.empId}/${data.type}`,
      "w1",
      "status=1,toolbar=1,menubar=1"
    );

    window.open(
      `http://172.28.1.16:8181/hr-rest-api/print/generate-clearance-forms/${data.empId}`,
      "w2",
      "status=1,toolbar=1,menubar=1"
    );

    $q.notify({
      type: "positive",
      message: `Printing ...`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Something went wrong!`,
    });
  }
  isSubmitting.value = false;
};
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <ALForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="isSubmitting" />
</template>
