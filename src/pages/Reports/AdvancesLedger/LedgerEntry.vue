<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import LedgerForm from "./LedgerForm.vue";
import { onMounted, reactive, ref } from "vue";
import { initval, required_fields } from "./constants/initialval.js";
import { useRoute } from "vue-router";
import { redirect } from "./constants/route-name.js";
import { SessionStorage } from "quasar";
import { useInfoSheetStore } from "src/stores/Employee/InfoSheet/infosheet-store.js";
import { useAdvancesLedgerStore } from "src/stores/Reports/AdvancesLedger/advances-ledger-store.js";
import { useNotify } from "src/hooks/useNotify.js";

const isSubmitting = ref(false);
const formdata = reactive({ ...initval });
const { params } = useRoute();
const formdialog = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const { dashboard_page } = redirect();
const { success, danger, warning } = useNotify();
const { getEmployeeInformation } = useInfoSheetStore();
const { save } = useAdvancesLedgerStore();

const checkValidity = () => {
  Object.keys(required_fields).forEach((require) => {
    console.log(formdata[require]);

    if (!formdata[require]) return [true, required_fields[require]];
  });

  return [false, ""];
};

const handleSave = async () => {
  const validate = checkValidity();
  console.log(validate);

  if (validate[0]) return warning(validate[1]);

  // isSubmitting.value = true;
  // formdata.memoType = formdata.credit == true ? "Credit" : "Debit";
  // await save(formdata)
  //   .then((response) => {
  //     isSubmitting.value = false;
  //     const { message, status } = response;
  //     if (status != 200) return danger(message);
  //     success(message);
  //     dashboard_page();
  //   })
  //   .catch((e) => {
  //     isSubmitting.value = false;
  //     isSubmitting.value = false;
  //   });
};

const handleAction = async () => {
  formdialog.show = true;
  formdialog.title = "Create new advances entry for this Employee?";
  formdialog.action = async () => await handleSave();
};

onMounted(async () => {
  const { data } = await getEmployeeInformation(
    params?.empid,
    SessionStorage.getItem("hr_emp_id")
  );
  const employee = data?.primary;

  formdata.preparedby = SessionStorage.getItem("user_name");
  formdata.empid = params?.empid;
  formdata.name = employee?.Wname;
  formdata.department = employee?.Department;
  formdata.division = employee?.Division;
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
      />
      <PageTitle />
    </div>
    <LedgerForm
      :data="formdata"
      :action="handleAction"
      :formdialog="formdialog"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
