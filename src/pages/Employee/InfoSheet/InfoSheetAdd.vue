<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import InfoSheetForm from "./InfoSheetForm.vue";
import { useInfoSheetStore } from "src/stores/Employee/InfoSheet/infosheet-store";
import { checkTypeOf, joinArrayOfStrings } from "src/hooks/dataUtility";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const infoSheetStore = useInfoSheetStore();
const isSubmitting = ref(false);
const $q = useQuasar();
const empid = SessionStorage.getItem("auth-store");

const initialValue = {
  soloParentStatus: false,
  EmpID: null,
  Fname: "",
  Mname: "",
  Lname: "",
  Suffix: "",
  SSSNo: "",
  TIN: "",
  PAGNo: "",
  NickN: "",
  DOB: "",
  POB: "",
  HTelno: "",
  PTelno: "",
  Email: "",
  corp_email: "",
  Sex: "",
  Blood: "",
  Height: "",
  Weight: "",
  Religion: "",
  Citizen: "",
  Skills: "",
  Hobby: "",
  ConPer: "",
  ConNum: "",
  CStatus: "",
  CoType: "EGMPC",
  Division: "",
  Department: "",
  Positn: "",
  eStatus: "",
  eRem: "Active",
  dHired: "",
  PinCde: "123456",
  LevelID: "",
  TimeID: "",
  BSalary: 0,
  PayFreq: "",
  PayCo: "",
  ECOLA1: 0,
  KTF: 0,
  PAGCON: 0,
  eSSSstat: "Active",
  PhilHealthID: "",
  atmAcctNum: "",
  eReason: "",
  Mother: "",
  Father: "",
  dateMe: "",
  Spouse: "",
  permanency: "",
  separatedate: "",
  separatereason: "",
  Email: "xxx@eternalgardens.ph",
  EMailAddress: "",
  job_classification: "",
  sourceOfRecruitment: "",
  pagIBIGMP2acctno: "",
  PagIBIGMP2: "",
  payslippin: "123456",
  // Educ
  ESchool: "",
  EFrom: "",
  Eto: "",
  ERemarks: "",
  HSchool: "",
  HFrom: "",
  HTo: "",
  HRemarks: "",
  VSchool: "",
  VCourse: "",
  VFrom: "",
  VTo: "",
  VRemarks: "",
  CSchool: "",
  CCourse: "",
  CFrom: "",
  CTo: "",
  CRemarks: "",
  GradSchool1: "",
  GradCourse1: "",
  GradFrom1: "",
  GradTo1: "",
  GradRemarks1: "",
  GradSchool2: "",
  GradCourse2: "",
  GradFrom2: "",
  GradTo2: "",
  GradRemarks2: "",
  PRCLicense: "",
  Remarks: "",
  //home addr
  hunit: "",
  hbuilding: "",
  hlot: "",
  hstreet: "",
  hsubd: "",
  hregion: "",
  hprovince: "",
  hcity: "",
  hbrgy: "",
  //province
  punit: "",
  pbuilding: "",
  plot: "",
  pstreet: "",
  psubd: "",
  pregion: "",
  pprovince: "",
  pcity: "",
  pbrgy: "",
  img_src: null,
  //dependents
  Dependents: [],
  is_same: false,
  edited_by: empid,
  is_editing: false,
  UserID: empid,
  override: 0,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Are you sure you want to save the details?",
  label: "Save",
});

const details = reactive(initialValue);

const getDetails = async () => {
  isSubmitting.value = true;
  const response = await infoSheetStore.getLastEmpID();

  details.EmpID = response.data;

  isSubmitting.value = false;
};

const storeData = async () => {
  isSubmitting.value = true;

  if (details.EmpID == "") {
    $q.notify({
      type: "negative",
      message: `Employee is required.`,
    });
    isSubmitting.value = false;

    return;
  }

  // if (
  //   checkTypeOf(details.hregion) == "" ||
  //   checkTypeOf(details.pregion) == ""
  // ) {
  //   $q.notify({
  //     type: "negative",
  //     message: `Region is required.`,
  //   });
  //   isSubmitting.value = false;

  //   return;
  // }

  // if (
  //   checkTypeOf(details.hprovince) == "" ||
  //   checkTypeOf(details.pprovince) == ""
  // ) {
  //   $q.notify({
  //     type: "negative",
  //     message: `Province is required.`,
  //   });
  //   isSubmitting.value = false;

  //   return;
  // }

  // if (checkTypeOf(details.hcity) == "" || checkTypeOf(details.pcity) == "") {
  //   $q.notify({
  //     type: "negative",
  //     message: `City is required.`,
  //   });
  //   isSubmitting.value = false;

  //   return;
  // }

  // if (checkTypeOf(details.hbrgy) == "" || checkTypeOf(details.pbrgy) == "") {
  //   $q.notify({
  //     type: "negative",
  //     message: `Barangay is required.`,
  //   });
  //   isSubmitting.value = false;

  //   return;
  // }

  //check dependents
  let allDependents = true;

  details.Dependents.forEach((dependents) => {
    if (
      dependents.DepName == "" ||
      dependents.DepRelation == "" ||
      dependents.DepDOB == ""
    ) {
      allDependents = false;
      return;
    }
  });

  if (allDependents == false) {
    $q.notify({
      type: "negative",
      message: `Please fill in all required fields.`,
    });
    isSubmitting.value = true;

    return;
  }

  const formData = {
    ...details,
    HAddr: joinArrayOfStrings([
      details.hunit,
      details.hstreet,
      details.hlot,
      details.hbuilding,
      details.hsubd,
      checkTypeOf(details.hbrgy),
      checkTypeOf(details.hcity),
      checkTypeOf(details.hprovince),
      checkTypeOf(details.hregion),
    ]),
    hunit: details.hunit,
    hstreet: details.hstreet,
    hlot: details.hlot,
    hbuilding: details.hbuilding,
    hsubd: details.hsubd,
    hbrgy: checkTypeOf(details.hbrgy),
    hcity: checkTypeOf(details.hcity),
    hregion: checkTypeOf(details.hregion),
    hprovince: checkTypeOf(details.hprovince),
    //province
    PAddr: joinArrayOfStrings([
      details.punit,
      details.pstreet,
      details.plot,
      details.pbuilding,
      details.psubd,
      checkTypeOf(details.pbrgy),
      checkTypeOf(details.pcity),
      checkTypeOf(details.pprovince),
      checkTypeOf(details.pregion),
    ]),
    punit: details.punit,
    pstreet: details.pstreet,
    plot: details.plot,
    pbuilding: details.pbuilding,
    pbsubd: details.psubd,
    pbrgy: checkTypeOf(details.pbrgy),
    pcity: checkTypeOf(details.pcity),
    pprovince: checkTypeOf(details.pprovince),
    pregion: checkTypeOf(details.pregion),
    Wname:
      (details?.Lname ? details.Lname : "") +
      ", " +
      (details?.Fname ? details.Fname : "") +
      " " +
      (details?.Mname ? details.Mname : "") +
      " " +
      (details?.Suffix ? details.Suffix : ""),
  };

  try {
    const response = await infoSheetStore.saveEmployeeInformation(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.dashboard_page();
  } catch (error) {
    if (error?.response?.data?.override == 0) {
      //ask if they want to override then re submit with override = 1
      $q.dialog({
        title: "Record Conflict, Continue?",
        message:
          error.response.data.message + " Do you want to continue saving?",
        cancel: true,
        persistent: true,
      }).onOk(() => {
        details.override = 1;
        storeData();
      });
    } else {
      $q.notify({
        type: "negative",
        message: `${error.response.data.message}`,
      });
    }
  }
  isSubmitting.value = false;
};

onMounted(async () => {
  await getDetails();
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
    <InfoSheetForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />

    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
