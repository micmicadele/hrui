<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import EnrollmentForm from "./EnrollmentForm.vue";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const link = redirect();
const cfdStore = useCFDStore();
const $q = useQuasar();
const isLoading = ref(true);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const data = reactive({
  empId: "",
  employeeName: "",
  dateHired: "",
  position: "",
  branch: "",
  department: "",
  presentAddress: "",
  provincialAddress: "",
  hunit: "",
  hstreet: "",
  hlot: "",
  hbuilding: "",
  hsubd: "",
  hregion: "",
  hprovince: "",
  hcity: "",
  hbrgy: "",
  punit: "",
  pstreet: "",
  plot: "",
  pbuilding: "",
  psubd: "",
  pregion: "",
  pprovince: "",
  pcity: "",
  pbrgy: "",
  is_same: false,
  presentAddressPhoto: null,
  provincialAddressPhoto: null,
  addedBy: empid,
  approved: "",
  status: "",
  is_hr,
});

const dialog = reactive({
  show: false,
  action: null,
  icon: "visibility",
  title: "View Enrollment Request",
  label: "View",
});

const getFirstValue = (record, fields, fallback = "") => {
  for (const field of fields) {
    const value = record?.[field];

    if (
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ""
    ) {
      return typeof value === "string" ? value.trim() : value;
    }
  }

  return fallback;
};

const normalizeEnrollment = (record = {}) => {
  const details = Array.isArray(record) ? record[0] ?? {} : record;

  return {
    empId: getFirstValue(details, ["empId", "EmpID", "empid", "employee_id"]),
    employeeName: getFirstValue(details, [
      "employeeName",
      "EmployeeName",
      "name",
      "Name",
      "wname",
      "Wname",
    ]),
    dateHired: getFirstValue(details, [
      "dateHired",
      "DateHired",
      "dHired",
      "Dhired",
    ]),
    position: getFirstValue(details, ["position", "Position", "positn"]),
    branch: getFirstValue(details, ["branch", "Branch", "division"]),
    department: getFirstValue(details, ["department", "Department"]),
    presentAddress: getFirstValue(details, [
      "presentAddress",
      "PresentAddress",
      "present_address",
    ]),
    provincialAddress: getFirstValue(details, [
      "provincialAddress",
      "ProvincialAddress",
      "provincial_address",
    ]),
    hunit: getFirstValue(details, ["hunit", "HUnit"]),
    hstreet: getFirstValue(details, ["hstreet", "HStreet"]),
    hlot: getFirstValue(details, ["hlot", "HLot"]),
    hbuilding: getFirstValue(details, ["hbuilding", "HBuilding"]),
    hsubd: getFirstValue(details, ["hsubd", "HSubd"]),
    hregion: getFirstValue(details, ["hregion", "HRegion"]),
    hprovince: getFirstValue(details, ["hprovince", "HProvince"]),
    hcity: getFirstValue(details, ["hcity", "HCity"]),
    hbrgy: getFirstValue(details, ["hbrgy", "HBrgy"]),
    punit: getFirstValue(details, ["punit", "PUnit"]),
    pstreet: getFirstValue(details, ["pstreet", "PStreet"]),
    plot: getFirstValue(details, ["plot", "PLot"]),
    pbuilding: getFirstValue(details, ["pbuilding", "PBuilding"]),
    psubd: getFirstValue(details, ["psubd", "PSubd"]),
    pregion: getFirstValue(details, ["pregion", "PRegion"]),
    pprovince: getFirstValue(details, ["pprovince", "PProvince"]),
    pcity: getFirstValue(details, ["pcity", "PCity"]),
    pbrgy: getFirstValue(details, ["pbrgy", "PBrgy"]),
    is_same: Boolean(getFirstValue(details, ["is_same", "isSame"], false)),
    presentAddressPhoto: getFirstValue(details, [
      "presentAddressPhoto",
      "PresentAddressPhoto",
      "present_address_photo",
      "present_address_photo_url",
      "hphoto",
      "hPhoto",
      "HPhoto",
      "Hphoto",
    ]),
    provincialAddressPhoto: getFirstValue(details, [
      "provincialAddressPhoto",
      "ProvincialAddressPhoto",
      "provincial_address_photo",
      "provincial_address_photo_url",
      "pphoto",
      "pPhoto",
      "PPhoto",
      "Pphoto",
    ]),
    addedBy: getFirstValue(details, ["addedBy", "AddedBy"], empid),
    approved: getFirstValue(details, ["approved", "Approved"]),
    status: getFirstValue(details, ["status", "Status"]),
    is_hr,
  };
};

const mergeEmployeeDetails = async (enrollment) => {
  const normalizedEnrollment = normalizeEnrollment(enrollment);

  if (!normalizedEnrollment.empId) {
    return normalizedEnrollment;
  }

  try {
    const employee = await cfdStore.getEnrollmentEmployee(
      normalizedEnrollment.empId
    );
    const employeeDetails = Array.isArray(employee) ? employee[0] ?? {} : employee;

    return normalizeEnrollment({
      ...enrollment,
      ...employeeDetails,
      presentAddressPhoto: normalizedEnrollment.presentAddressPhoto,
      provincialAddressPhoto: normalizedEnrollment.provincialAddressPhoto,
      employeeName:
        normalizedEnrollment.employeeName ||
        getFirstValue(employeeDetails, ["Name", "name", "Wname", "wname"]),
      dateHired:
        normalizedEnrollment.dateHired ||
        getFirstValue(employeeDetails, [
          "DateHired",
          "dateHired",
          "dHired",
          "Dhired",
        ]),
    });
  } catch (error) {
    return normalizedEnrollment;
  }
};

const loadEnrollment = async () => {
  try {
    const response = await cfdStore.getEnrollment(route.params.id);
    Object.assign(data, await mergeEmployeeDetails(response));
  } catch (error) {
    $q.notify({
      type: "negative",
      message:
        error.response?.data?.message ??
        error.response?.data?.error ??
        "Unable to load enrollment request.",
    });
    link.dashboard_page();
  } finally {
    isLoading.value = false;
  }
};

onMounted(loadEnrollment);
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

    <EnrollmentForm
      v-if="!isLoading"
      :data="data"
      :action="() => {}"
      :dialog="dialog"
      :submitting="false"
      readonly
    />

    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
