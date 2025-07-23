<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { ref, reactive } from "vue";
import { redirect } from "./constants/route-names";
import { useInfoExtractor } from "../../../stores/Reports/InfoExtractor/info-extractor-store";
import MonitoringForm from "./MonitoringForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useRouter } from "vue-router";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";

const $q = useQuasar();
const link = redirect();
const isSubmitting = ref(false);
const lvobotwfhStore = useLVOBOTWFHStore();
const route = useRouter();
const userid = SessionStorage.getItem("hr_emp_id");
const empid = route.currentRoute.value.params.empid;
const type = route.currentRoute.value.params.type;

const initialValues = {
  EmpId: empid,
  type: type,
  LV: {
    LeaveType: "",
    OrigSched: "",
    StartDate: "",
    EndDate: "",
    NoOfDays: "",
    Reason: "",
  },
  OT: {
    OtDate: "",
    StartTime: "",
    EndTime: "",
    Purpose: "",
    trdate: "",
  },
  UT: {
    UtDate: "",
    UtTime: "",
    Reason: "",
  },
  OBT: {
    Origin: "",
    Destination: "",
    DepDate: "",
    EstNoDays: "",
    Purpose: "",
    PerDiem: 0,
    Transpo: 0,
    Hotel: 0,
    Others: 0,
    ContactId: "",
    Approvedby: "",
    Notedby: "",
    ContactName: "",
  },
  OBL: {
    OBDate: "",
    Purpose: "",
  },
  CRD: {
    Date1: "",
    Date2: "",
    numdays: "",
    Reason: "",
  },
  WFH: {
    wfhDate: "",
    StartTime: "",
    EndTime: "",
    Projcode: "",
    Projname: " ",
    Reason: "",
  },
  LTCONSIDERATION: {
    trdate: "",
    reason: "",
  },
};

const data = reactive(initialValues);

const saveDetails = async () => {
  isSubmitting.value = true;

  const formData = {
    EmpId: data.EmpId,
    type: data.type,
    ...data[data.type],
    UserID: userid,
  };

  try {
    const response = await lvobotwfhStore.saveManualFiling(formData);

    $q.notify({
      type: "positive",
      message: `${response?.data?.message || "Details saved successfully!"}`,
    });

    if (data.type == "OBT") {
      const obt_response = await lvobotwfhStore.printOBTForm(
        reponse?.data?.RecordNo,
        userid
      );

      const { responseURL } = obt_response?.request;

      window.open(responseURL, "OBT_FORM_PRINT_#" + response?.data?.RecordNo);
    }

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Failed to save details. Please try again.",
    });
  } finally {
    isSubmitting.value = false;
  }
  return;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Confirm Details and Save",
  label: "Save",
});

const checkFiling = () => {
  $q.dialog({
    dark: false,
    title: "Confirm",
    message:
      "This application will be reviewed before saving, would you like to proceed?",
    cancel: true,
    persistent: true,
  })
    .onOk(async () => {
      const formData = {
        EmpId: data.EmpId,
        type: data.type,
        ...data[data.type],
        UserID: userid,
      };

      isSubmitting.value = true;

      try {
        await lvobotwfhStore.reviewManualFiling(formData);

        isSubmitting.value = false;
      } catch (error) {
        $q.notify({
          type: "negative",
          message: `${
            error?.response?.data?.message ||
            "Failed to check details. Please try again."
          }`,
        });
        isSubmitting.value = false;
        return;
      }

      dialog.show = true;
      dialog.action = saveDetails;
    })
    .onCancel(() => {
      $q.notify({
        type: "info",
        message: "Cancelled application.",
      });
    });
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

    <MonitoringForm
      :data="data"
      :action="checkFiling"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>

  <LoadingComponent :isSubmitting="isSubmitting" />
</template>
