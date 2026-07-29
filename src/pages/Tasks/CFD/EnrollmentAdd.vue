<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import EnrollmentForm from "./EnrollmentForm.vue";
import { checkTypeOf } from "src/hooks/dataUtility";

const link = redirect();
const cfdStore = useCFDStore();
const isSubmitting = ref(false);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {
  empId: is_hr == 1 ? "" : +empid,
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
  status: 0,
  is_hr: is_hr,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Enrollment Request?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const addressFields = [
  "hunit",
  "hstreet",
  "hlot",
  "hbuilding",
  "hsubd",
  "hregion",
  "hprovince",
  "hcity",
  "hbrgy",
  "punit",
  "pstreet",
  "plot",
  "pbuilding",
  "psubd",
  "pregion",
  "pprovince",
  "pcity",
  "pbrgy",
];

const getMissingPhotoFields = () =>
  [
    {
      value: data.presentAddressPhoto,
      label: "Present Address Photo",
    },
    {
      value: data.provincialAddressPhoto,
      label: "Provincial Address Photo",
    },
  ]
    .filter((field) => !field.value)
    .map((field) => field.label);

const getUploadFile = (file) => {
  if (Array.isArray(file)) {
    return file[0] ?? null;
  }

  if (file?.length && file[0]) {
    return file[0];
  }

  return file?.__file ?? file?.file ?? file ?? null;
};

const storeData = async () => {
  const missingPhotoFields = getMissingPhotoFields();
  const presentAddressPhoto = getUploadFile(data.presentAddressPhoto);
  const provincialAddressPhoto = getUploadFile(data.provincialAddressPhoto);

  if (!presentAddressPhoto && !missingPhotoFields.includes("Present Address Photo")) {
    missingPhotoFields.push("Present Address Photo");
  }

  if (
    !provincialAddressPhoto &&
    !missingPhotoFields.includes("Provincial Address Photo")
  ) {
    missingPhotoFields.push("Provincial Address Photo");
  }

  if (missingPhotoFields.length > 0) {
    $q.notify({
      type: "negative",
      message: `${missingPhotoFields.join(" and ")} ${
        missingPhotoFields.length === 1 ? "is" : "are"
      } required.`,
    });
    return;
  }

  isSubmitting.value = true;

  const formData = new FormData();
  formData.append("empId", data.empId);
  formData.append("presentAddress", data.presentAddress);
  formData.append("provincialAddress", data.provincialAddress);
  addressFields.forEach((field) => {
    formData.append(field, checkTypeOf(data[field]));
  });
  formData.append("presentAddressPhoto", presentAddressPhoto);
  formData.append("provincialAddressPhoto", provincialAddressPhoto);
  formData.append("hphoto", presentAddressPhoto);
  formData.append("pphoto", provincialAddressPhoto);
  formData.append("addedBy", data.addedBy);
  formData.append("approved", data.approved);
  formData.append("status", data.status);

  try {
    const response = await cfdStore.saveEnrollment(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response?.data?.message ?? error.response?.data?.error}`,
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
    <EnrollmentForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :submitting="isSubmitting"
    />
  </PageWrapper>
</template>
