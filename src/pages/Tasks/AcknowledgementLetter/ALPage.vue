<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { ref, reactive } from "vue";
import ALForm from "./ALForm.vue";
import { useALStore } from "../../../stores/Tasks/AL/al-store.js";
import LoadingComponent from "src/components/LoadingComponent.vue";

const isSubmitting = ref(false);
const ALStore = useALStore();
const hr_emp_id = SessionStorage.getItem("hr_emp_id");
const initialValue = {
  empid: "",
  language: "",
  interview_type: 0,
  interview_date: "",
  meeting_id: "",
  resignation_date: "",
  meeting_passcode: "",
  notice: "30",
  UserID: hr_emp_id,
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

const printAL = async () => {
  if (data.empid == "") {
    $q.notify({
      type: "negative",
      message: `Please choose an employee!`,
    });
    return;
  }

  if (data.language == "") {
    $q.notify({
      type: "negative",
      message: `Please choose a language!`,
    });
    return;
  }
  if (data.notice == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate days of notice!`,
    });
    return;
  }
  if (data.interview_date == "") {
    $q.notify({
      type: "negative",
      message: `Please choose an interview date!`,
    });
    return;
  }
  if (data.resignation_date == "") {
    $q.notify({
      type: "negative",
      message: `Please choose a resignation date!`,
    });
    return;
  }
  if (data.interview_type == 1) {
    if (data.meeting_id == "" || data.meeting_passcode == "") {
      $q.notify({
        type: "negative",
        message: `Please indicate zoom credentials!`,
      });
      return;
    }
  } else {
    data.meeting_id = "";
    data.meeting_passcode = "";
  }

  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  try {
    const ALresponse = await ALStore.printLetter(formData);

    const { responseURL: ALResponse } = ALresponse?.request;
    //Ack letter
    window.open(
      ALResponse,
      `acknowledgement_letter_${formData.empid}`,
      "status=1,toolbar=1,menubar=1"
    );

    const ClearanceResponse = await ALStore.printClearance(formData.empid);

    const { responseURL: clResponse } = ClearanceResponse?.request;

    //clearance forms
    window.open(
      clResponse,
      `clearance_forms_${formData.empid}`,
      "status=1,toolbar=1,menubar=1"
    );

    const accountabilityResponse = await ALStore.printAccountability(
      formData.empid,
      "ho"
    );

    const { responseURL: accountResponse } = accountabilityResponse?.request;

    //clearance forms
    window.open(
      accountResponse,
      `accountability_form_ho_${formData.empid}`,
      "status=1,toolbar=1,menubar=1"
    );

    const accountabilityResponseBr = await ALStore.printAccountability(
      formData.empid,
      "br"
    );
    const { data: brResponse } = accountabilityResponseBr;
    const { responseURL: accountResponseBr } =
      accountabilityResponseBr?.request;

    //clearance forms
    if (!brResponse?.status && brResponse?.status != "no") {
      window.open(
        accountResponseBr,
        `accountability_form_br_${formData.empid}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
    $q.notify({
      type: "positive",
      message: `Printing Documents Now...`,
    });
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
    <ALForm
      :data="data"
      :action="printAL"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="isSubmitting" />
</template>
