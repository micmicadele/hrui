<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useQuasar, SessionStorage } from "quasar";
import SalaryEntryForm from "./SalaryEntryForm.vue";
import { useSalaryEntryStore } from "src/stores/Employee/SalaryEntry/salary-entry-store";

const link = redirect();
const salaryEntryStore = useSalaryEntryStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const $q = useQuasar();
const Employee_ID = router.currentRoute.value.params.id;

const initialValue = {
  atmgroup: "",
  Wname: "",
  EmpID: "",
  BSAmt: 0,
  ECOLA: 0,
  TShield: 0,
  AllowT: 0,
  ktf_investment: 0,
  PayrollCutoff: "",
  UserID: emp_id,
};

const details = reactive(initialValue);

const redirectToParent = () => {
  router.push({ name: "hr-route-employee-salary-entry-dashboard" });
};

const getDetails = async () => {
  isSubmitting.value = true;
  const response = await salaryEntryStore.getEmployeeSalaryInfo(Employee_ID);

  const { data } = response;

  if (data) {
    const {
      BSAmt,
      ECOLA,
      TShield,
      AllowT,
      ktf_investment,
      Wname,
      EmpID,
      atmgroup,
      PayrollCutoff,
    } = data;

    details.BSAmt = BSAmt;
    details.ECOLA = ECOLA;
    details.AllowT = AllowT;
    details.TShield = TShield;
    details.ktf_investment = ktf_investment;
    details.atmgroup = +atmgroup;
    details.Wname = Wname;
    details.PayrollCutoff = PayrollCutoff;
    details.EmpID = EmpID;
  }

  isSubmitting.value = false;
};

onMounted(async () => {
  isSubmitting.value = false;
  await getDetails();
});

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    delete formData.is_editing;

    const response = await salaryEntryStore.saveSalary(formData, Employee_ID);
    console.log(response);
    $q.notify({
      type: "positive",
      message: `${response.message}`,
    });

    redirectToParent();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Something went wrong, If issue persists please contact MIS Department.`,
    });
  }
  isSubmitting.value = false;
};

const dialog = reactive({
  show: false,
  action: storeData,
  icon: "save",
  title: "Update Salary Information?",
  label: "Save",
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
    <SalaryEntryForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :submitting="isSubmitting"
    />
  </PageWrapper>
</template>
