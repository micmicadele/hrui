<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import { computed, onMounted, onUnmounted, ref, toRefs, watch } from "vue";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import { checkTypeOf, joinArrayOfStrings } from "src/hooks/dataUtility";
import { useAddress } from "src/hooks/addressAPI";
import { api } from "src/boot/axios";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
  prefilled: Boolean,
  readonly: {
    type: Boolean,
    default: false,
  },
});

const { data, action, dialog, submitting } = toRefs(props);
const isReadOnly = computed(() => props.readonly === true);

const employees = ref([]);
const options = ref([]);
const cfdStore = useCFDStore();
const $q = useQuasar();
const sessionEmpId = SessionStorage.getItem("auth-store");
const isHrAccess = Number(data.value.is_hr) === 1;
const {
  address_data,
  component_states,
  handleRegionChange,
  handleProvinceChange,
  handleCityChange,
} = useAddress();

const toUpperValue = (value) => String(value ?? "").toUpperCase();

const buildEmployeeName = (employee) => {
  const lastName = employee?.Lname ?? employee?.lname ?? "";
  const firstName = employee?.Fname ?? employee?.fname ?? "";
  const middleName = employee?.Mname ?? employee?.mname ?? "";

  return `${lastName}${lastName ? ", " : ""}${firstName}${
    middleName ? ` ${middleName}` : ""
  }`;
};

const getEmployeeName = (employee) =>
  toUpperValue(
    employee?.Name ??
      employee?.name ??
      employee?.employeeName ??
      employee?.EmployeeName ??
      employee?.wname ??
      employee?.Wname ??
      buildEmployeeName(employee)
  );

const getEmployeeId = (employee) =>
  employee?.EmpID ?? employee?.empid ?? employee?.EmpId ?? employee?.empId;

const getEmployeePosition = (employee) =>
  toUpperValue(employee?.Position ?? employee?.position ?? employee?.positn);

const getEmployeeBranch = (employee) =>
  toUpperValue(employee?.Branch ?? employee?.branch ?? employee?.division);

const getEmployeeDepartment = (employee) =>
  toUpperValue(employee?.Department ?? employee?.department);

const addressFields = [
  "unit",
  "lot",
  "street",
  "building",
  "subd",
  "region",
  "province",
  "city",
  "brgy",
];
const savedProvincialAddress = ref(null);

const formatDateField = (value) => {
  if (!value) {
    return "";
  }

  return String(value).replace(/:AM|:PM/g, "").slice(0, 10);
};

const getEmployeeDateHired = (employee) =>
  formatDateField(
    employee?.DateHired ??
      employee?.dateHired ??
      employee?.dHired ??
      employee?.Dhired
  );

const getAddressValue = (employee, field) =>
  toUpperValue(employee?.[field] ?? employee?.[field.toLowerCase()]);

const getAddressPartValue = (value) => toUpperValue(checkTypeOf(value));

const getFormattedAddress = (prefix) =>
  toUpperValue(
    joinArrayOfStrings([
      getAddressPartValue(data.value[`${prefix}unit`]),
      getAddressPartValue(data.value[`${prefix}street`]),
      getAddressPartValue(data.value[prefix === "h" ? "hlot" : "plot"]),
      getAddressPartValue(data.value[`${prefix}building`]),
      getAddressPartValue(data.value[`${prefix}subd`]),
      getAddressPartValue(data.value[`${prefix}brgy`]),
      getAddressPartValue(data.value[`${prefix}city`]),
      getAddressPartValue(data.value[`${prefix}province`]),
      getAddressPartValue(data.value[`${prefix}region`]),
    ])
  );

const syncAddressStrings = () => {
  data.value.presentAddress = getFormattedAddress("h");
  data.value.provincialAddress = getFormattedAddress("p");
};

const copyPresentAddressToProvincial = () => {
  if (isReadOnly.value) {
    return;
  }

  if (data.value.is_same === true && !savedProvincialAddress.value) {
    savedProvincialAddress.value = Object.fromEntries(
      addressFields.map((field) => [field, data.value[`p${field}`]])
    );
  }

  addressFields.forEach((field) => {
    data.value[`p${field}`] =
      data.value.is_same === true
        ? data.value[`h${field}`]
        : savedProvincialAddress.value?.[field] ?? "";
  });

  if (data.value.is_same !== true) {
    savedProvincialAddress.value = null;
  }

  syncAddressStrings();
};

const getEmployeeOptionLabel = (employee) => getEmployeeName(employee);
const getEmployeeOptionValue = (employee) => getEmployeeId(employee);
const getEmployeeDisplayValue = () => {
  if (data.value.employeeName) {
    return data.value.employeeName;
  }

  const employee = options.value.find(
    (item) => getEmployeeId(item) == data.value.empId
  );

  return getEmployeeName(employee);
};

const getMissingPhotoFields = () =>
  [
    {
      value: data.value.presentAddressPhoto,
      label: "Present Address Photo",
    },
    {
      value: data.value.provincialAddressPhoto,
      label: "Provincial Address Photo",
    },
  ]
    .filter((field) => !field.value)
    .map((field) => field.label);

const presentAddressPhotoPreview = ref("");
const provincialAddressPhotoPreview = ref("");
const presentAddressPhotoPreviewError = ref(false);
const provincialAddressPhotoPreviewError = ref(false);
const photoPreviewDialog = ref(false);
const selectedPhotoPreview = ref("");
const selectedPhotoPreviewLabel = ref("");
const PHOTO_MAX_FILE_SIZE = 5 * 1024 * 1024;

const getPreviewFile = (file) => {
  if (typeof file === "string") {
    return file;
  }

  if (Array.isArray(file)) {
    return file[0];
  }

  if (file?.length && file[0]) {
    return file[0];
  }

  if (file?.__file) {
    return file.__file;
  }

  if (file?.file) {
    return file.file;
  }

  return file;
};

const getPhotoPreviewUrl = (path) => {
  if (!path) {
    return "";
  }

  let photoPath = String(path).trim().replace(/\\/g, "/");

  if (photoPath.startsWith("blob:") || photoPath.startsWith("data:")) {
    return photoPath;
  }

  if (/^https?:\/\//i.test(photoPath)) {
    return photoPath;
  }

  photoPath = photoPath
    .replace(/^\/+/, "")
    .replace(/^storage\/app\/public\//i, "storage/")
    .replace(/^app\/public\//i, "storage/")
    .replace(/^public\//i, "storage/");

  return `${api.defaults.baseURL}/${encodeURI(photoPath)}`;
};

const setPhotoPreview = (file, previewRef) => {
  if (previewRef.value?.startsWith("blob:")) {
    URL.revokeObjectURL(previewRef.value);
  }

  previewRef.value = "";

  const previewFile = getPreviewFile(file);

  if (!previewFile) {
    return;
  }

  if (typeof previewFile === "string") {
    previewRef.value = getPhotoPreviewUrl(previewFile);
    return;
  }

  try {
    previewRef.value = URL.createObjectURL(previewFile);
  } catch {
    if (typeof FileReader === "undefined") {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      previewRef.value = reader.result || "";
    };

    reader.readAsDataURL(previewFile);
  }
};

const handlePresentPhotoError = () => {
  presentAddressPhotoPreviewError.value = true;
};

const handleProvincialPhotoError = () => {
  provincialAddressPhotoPreviewError.value = true;
};

const getPreviewFileName = (file, fallback) => {
  const previewFile = getPreviewFile(file);

  if (previewFile?.name) {
    return previewFile.name;
  }

  if (typeof previewFile === "string") {
    return previewFile.split(/[\\/]/).pop() || fallback;
  }

  return fallback;
};

const getPreviewFileSize = (file) => {
  const previewFile = getPreviewFile(file);

  if (!previewFile?.size) {
    return "";
  }

  if (previewFile.size >= 1024 * 1024) {
    return `${(previewFile.size / (1024 * 1024)).toFixed(2)} MB`;
  }

  return `${Math.max(1, Math.round(previewFile.size / 1024))} KB`;
};

const setPresentAddressPhotoPreview = (file) => {
  data.value.presentAddressPhoto = file;
  setPhotoPreview(file, presentAddressPhotoPreview);
};

const setProvincialAddressPhotoPreview = (file) => {
  data.value.provincialAddressPhoto = file;
  setPhotoPreview(file, provincialAddressPhotoPreview);
};

const syncPresentAddressPhotoPreview = (file) => {
  presentAddressPhotoPreviewError.value = false;
  setPhotoPreview(file, presentAddressPhotoPreview);
};

const syncProvincialAddressPhotoPreview = (file) => {
  provincialAddressPhotoPreviewError.value = false;
  setPhotoPreview(file, provincialAddressPhotoPreview);
};

const openPhotoPreview = (src, label) => {
  selectedPhotoPreview.value = src;
  selectedPhotoPreviewLabel.value = label;
  photoPreviewDialog.value = true;
};

const clearPresentAddressPhoto = () => {
  data.value.presentAddressPhoto = null;
  setPhotoPreview(null, presentAddressPhotoPreview);
};

const clearProvincialAddressPhoto = () => {
  data.value.provincialAddressPhoto = null;
  setPhotoPreview(null, provincialAddressPhotoPreview);
};

const notifyRejectedPhoto = (rejectedEntries = []) => {
  const hasSizeError = rejectedEntries.some(
    (entry) => entry.failedPropValidation === "max-file-size"
  );

  $q.notify({
    type: "negative",
    message: hasSizeError
      ? "Image must be 5 MB or smaller."
      : "Unsupported image format. Please upload JPG, JPEG, or PNG.",
  });
};

const showDialog = () => {
  if (isReadOnly.value) {
    return;
  }

  syncAddressStrings();

  if (!data.value.presentAddress || !data.value.provincialAddress) {
    $q.notify({
      type: "negative",
      message: `${
        !data.value.presentAddress ? "Present Address" : "Provincial Address"
      } is required.`,
    });
    return;
  }

  const missingPhotoFields = getMissingPhotoFields();

  if (missingPhotoFields.length > 0) {
    $q.notify({
      type: "negative",
      message: `${missingPhotoFields.join(" and ")} ${
        missingPhotoFields.length === 1 ? "is" : "are"
      } required.`,
    });
    return;
  }

  dialog.value.show = true;
  dialog.value.action = action;
};

const setEmployeeInfo = (employee) => {
  const details = Array.isArray(employee) ? employee[0] : employee;

  data.value.employeeName = getEmployeeName(details);
  data.value.dateHired = getEmployeeDateHired(details);
  data.value.position = getEmployeePosition(details);
  data.value.branch = getEmployeeBranch(details);
  data.value.department = getEmployeeDepartment(details);
  addressFields.forEach((field) => {
    data.value[`h${field}`] = getAddressValue(details, `h${field}`);
    data.value[`p${field}`] = getAddressValue(details, `p${field}`);
  });
  syncAddressStrings();
};

const getEmployees = async () => {
  return await cfdStore.getEnrollmentEmployees();
};

const getEmployee = async (empid) => {
  if (!empid) return;

  const employee = await cfdStore.getEnrollmentEmployee(empid);
  setEmployeeInfo(employee);

  return Array.isArray(employee) ? employee[0] : employee;
};

const filterFn = (val, update) => {
  update(() => {
    if (!isHrAccess) {
      options.value = employees.value;
      return;
    }

    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (employee) =>
        getEmployeeName(employee).toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

watch(
  () => data.value.empId,
  (empid) => {
    if (isReadOnly.value || props.prefilled || !isHrAccess) {
      return;
    }

    const employee = employees.value.find(
      (item) => getEmployeeId(item) == empid
    );

    if (employee) {
      setEmployeeInfo(employee);
      return;
    }

    getEmployee(empid);
  }
);

watch(
  () => data.value.presentAddressPhoto,
  syncPresentAddressPhotoPreview,
  { immediate: true }
);

watch(
  () => data.value.provincialAddressPhoto,
  syncProvincialAddressPhotoPreview,
  { immediate: true }
);

watch(
  () => [
    ...addressFields.map((field) => data.value[`h${field}`]),
    ...addressFields.map((field) => data.value[`p${field}`]),
  ],
  syncAddressStrings
);

onUnmounted(() => {
  if (presentAddressPhotoPreview.value?.startsWith("blob:")) {
    URL.revokeObjectURL(presentAddressPhotoPreview.value);
  }

  if (provincialAddressPhotoPreview.value?.startsWith("blob:")) {
    URL.revokeObjectURL(provincialAddressPhotoPreview.value);
  }
});

onMounted(async () => {
  if (isReadOnly.value || props.prefilled) {
    return;
  }

  if (!isHrAccess) {
    data.value.empId = Number(sessionEmpId || data.value.empId || 0);
    const employee = await getEmployee(data.value.empId);

    employees.value = employee ? [employee] : [];
    options.value = employees.value;
    return;
  }

  employees.value = await getEmployees();
  options.value = employees.value;
  await getEmployee(data.value.empId);
});
</script>

<template>
  <q-form class="calamity-enrollment-form" @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Employee Information</p>
      <div class="row">
        <q-select
          v-if="isHrAccess && !isReadOnly && !prefilled"
          :readonly="isReadOnly || !isHrAccess"
          :use-input="isHrAccess && !isReadOnly"
          outlined
          dense
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="options"
          hide-selected
          fill-input
          label="Employee Full Name"
          v-model="data.empId"
          :display-value="getEmployeeDisplayValue()"
          @filter="filterFn"
          :option-label="getEmployeeOptionLabel"
          :option-value="getEmployeeOptionValue"
          emit-value
          map-options
          lazy-rules
          :rules="[(val) => !!val || 'Employee is Required']"
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>

        <q-input
          v-else
          outlined
          dense
          readonly
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Employee Name"
          v-model="data.employeeName"
          lazy-rules
          :rules="[(val) => !!val || 'Employee is Required']"
        />

        <q-input
          outlined
          dense
          readonly
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Date Hired"
          v-model="data.dateHired"
        />

        <q-input
          outlined
          dense
          readonly
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Position"
          v-model="data.position"
        />

        <q-input
          outlined
          dense
          readonly
          class="col-xs-12 col-md-6 q-pa-xs"
          label="Branch"
          v-model="data.branch"
        />

        <q-input
          outlined
          dense
          readonly
          class="col-xs-12 col-md-6 q-pa-xs"
          label="Department"
          v-model="data.department"
        />
      </div>

      <p class="text-subtitle2 q-mt-lg">Address</p>
      <div class="row">
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="House Number"
          v-model="data.hunit"
          :readonly="isReadOnly"
        />
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Street"
          v-model="data.hstreet"
          :readonly="isReadOnly"
        />
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Lot"
          v-model="data.hlot"
          :readonly="isReadOnly"
        />
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Building"
          v-model="data.hbuilding"
          :readonly="isReadOnly"
        />
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Subdivision"
          v-model="data.hsubd"
          :readonly="isReadOnly"
        />
        <q-select
          outlined
          dense
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="address_data.h.region"
          label="Region"
          v-model="data.hregion"
          option-label="label"
          option-value="value"
          @update:model-value="(e) => handleRegionChange(e, data, 'h')"
          :readonly="isReadOnly || component_states.readonly.h.region"
          :loading="component_states.fetching.h.region"
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Region is Required',
          ]"
        />

        <q-select
          outlined
          dense
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="address_data.h.province"
          label="Province"
          v-model="data.hprovince"
          option-label="label"
          option-value="value"
          @update:model-value="(e) => handleProvinceChange(e, data, 'h')"
          :readonly="isReadOnly || component_states.readonly.h.province"
          :loading="component_states.fetching.h.province"
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Province is Required',
          ]"
        />

        <q-select
          outlined
          dense
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="address_data.h.city"
          label="City/Municipality"
          v-model="data.hcity"
          option-label="label"
          option-value="value"
          @update:model-value="(e) => handleCityChange(e, data, 'h')"
          :readonly="isReadOnly || component_states.readonly.h.city"
          :loading="component_states.fetching.h.city"
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'City/Municipality is Required',
          ]"
        />

        <q-select
          outlined
          dense
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="address_data.h.brgy"
          label="Barangay"
          v-model="data.hbrgy"
          option-label="label"
          option-value="value"
          :readonly="isReadOnly || component_states.readonly.h.brgy"
          :loading="component_states.fetching.h.brgy"
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Barangay is Required',
          ]"
        />
        <div class="col-xs-12 col-md-4 q-pa-xs">
          <div class="photo-field-label">Present Address Photo *</div>
          <div
            v-if="isReadOnly && !presentAddressPhotoPreview"
            class="photo-empty-card"
          >
            No photo uploaded.
          </div>
          <div v-else-if="!presentAddressPhotoPreview" class="photo-upload-card">
            <div class="photo-upload-content">
              <div class="photo-upload-button">
                <q-icon name="photo_camera" size="18px" />
                <span>Upload Photo</span>
              </div>
              <div class="photo-upload-helper">
                or drag & drop your image here
              </div>
              <div class="photo-upload-hint">
                JPG, JPEG, PNG &bull; Max 5 MB
              </div>
            </div>
            <q-file
              borderless
              class="photo-upload-input"
              :model-value="data.presentAddressPhoto"
              accept=".jpg,.jpeg,.png,image/jpg,image/jpeg,image/png"
              :max-file-size="PHOTO_MAX_FILE_SIZE"
              @update:model-value="setPresentAddressPhotoPreview"
              @rejected="notifyRejectedPhoto"
              lazy-rules
              :rules="[(val) => !!val || 'Present Address Photo is Required']"
            />
          </div>
          <div v-else class="photo-preview-card">
            <q-img
              v-if="!presentAddressPhotoPreviewError"
              :src="presentAddressPhotoPreview"
              ratio="1"
              fit="contain"
              class="photo-preview-image"
              @error="handlePresentPhotoError"
            />
            <div v-else class="photo-empty-card">
              Uploaded photo could not be loaded.
            </div>
            <div class="photo-preview-meta">
              <div class="photo-preview-name ellipsis">
                {{
                  getPreviewFileName(
                    data.presentAddressPhoto,
                    "Present Address Photo"
                  )
                }}
              </div>
              <div v-if="getPreviewFileSize(data.presentAddressPhoto)">
                {{ getPreviewFileSize(data.presentAddressPhoto) }}
              </div>
              <div class="photo-preview-actions">
                <q-btn
                  dense
                  flat
                  class="photo-action-button"
                  icon="visibility"
                  label="View"
                  :disable="presentAddressPhotoPreviewError"
                  @click="
                    openPhotoPreview(
                      presentAddressPhotoPreview,
                      'Present Address Photo'
                    )
                  "
                />
                <div
                  v-if="!isReadOnly"
                  class="photo-action-button photo-replace-control"
                >
                  <q-icon name="sync" size="15px" />
                  <span>Replace</span>
                  <q-file
                    borderless
                    class="photo-replace-input"
                    :model-value="null"
                    accept=".jpg,.jpeg,.png,image/jpg,image/jpeg,image/png"
                    :max-file-size="PHOTO_MAX_FILE_SIZE"
                    @update:model-value="setPresentAddressPhotoPreview"
                    @rejected="notifyRejectedPhoto"
                  />
                </div>
                <q-btn
                  v-if="!isReadOnly"
                  dense
                  flat
                  class="photo-action-button"
                  icon="delete"
                  label="Remove"
                  @click="clearPresentAddressPhoto"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="q-gutter-md row items-center q-mt-lg">
        <p class="text-subtitle2">Provincial Address</p>
        <q-checkbox
          size="md"
          class="q-pb-md q-mx-md"
          v-model="data.is_same"
          color="black"
          label="Check if the same address as above."
          :disable="isReadOnly"
          @update:model-value="copyPresentAddressToProvincial"
        />
      </div>

      <div class="row">
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="House Number"
          v-model="data.punit"
          :readonly="isReadOnly"
        />
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Street"
          v-model="data.pstreet"
          :readonly="isReadOnly"
        />
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Lot"
          v-model="data.plot"
          :readonly="isReadOnly"
        />
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Building"
          v-model="data.pbuilding"
          :readonly="isReadOnly"
        />
        <q-input
          dense
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          label="Subdivision"
          v-model="data.psubd"
          :readonly="isReadOnly"
        />
        <q-select
          outlined
          dense
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="address_data.p.region"
          label="Region"
          v-model="data.pregion"
          option-label="label"
          option-value="value"
          @update:model-value="(e) => handleRegionChange(e, data, 'p')"
          :readonly="isReadOnly || component_states.readonly.p.region"
          :loading="component_states.fetching.p.region"
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Region is Required',
          ]"
        />

        <q-select
          outlined
          dense
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="address_data.p.province"
          label="Province"
          v-model="data.pprovince"
          option-label="label"
          option-value="value"
          @update:model-value="(e) => handleProvinceChange(e, data, 'p')"
          :readonly="isReadOnly || component_states.readonly.p.province"
          :loading="component_states.fetching.p.province"
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Province is Required',
          ]"
        />

        <q-select
          outlined
          dense
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="address_data.p.city"
          label="City/Municipality"
          v-model="data.pcity"
          option-label="label"
          option-value="value"
          @update:model-value="(e) => handleCityChange(e, data, 'p')"
          :readonly="isReadOnly || component_states.readonly.p.city"
          :loading="component_states.fetching.p.city"
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'City/Municipality is Required',
          ]"
        />

        <q-select
          outlined
          dense
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="address_data.p.brgy"
          label="Barangay"
          v-model="data.pbrgy"
          option-label="label"
          option-value="value"
          :readonly="isReadOnly || component_states.readonly.p.brgy"
          :loading="component_states.fetching.p.brgy"
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Barangay is Required',
          ]"
        />

        <div class="col-xs-12 col-md-4 q-pa-xs">
          <div class="photo-field-label">Provincial Address Photo *</div>
          <div
            v-if="isReadOnly && !provincialAddressPhotoPreview"
            class="photo-empty-card"
          >
            No photo uploaded.
          </div>
          <div
            v-else-if="!provincialAddressPhotoPreview"
            class="photo-upload-card"
          >
            <div class="photo-upload-content">
              <div class="photo-upload-button">
                <q-icon name="photo_camera" size="18px" />
                <span>Upload Photo</span>
              </div>
              <div class="photo-upload-helper">
                or drag & drop your image here
              </div>
              <div class="photo-upload-hint">
                JPG, JPEG, PNG &bull; Max 5 MB
              </div>
            </div>
            <q-file
              borderless
              class="photo-upload-input"
              :model-value="data.provincialAddressPhoto"
              accept=".jpg,.jpeg,.png,image/jpg,image/jpeg,image/png"
              :max-file-size="PHOTO_MAX_FILE_SIZE"
              @update:model-value="setProvincialAddressPhotoPreview"
              @rejected="notifyRejectedPhoto"
              lazy-rules
              :rules="[
                (val) => !!val || 'Provincial Address Photo is Required',
              ]"
            />
          </div>
          <div v-else class="photo-preview-card">
            <q-img
              v-if="!provincialAddressPhotoPreviewError"
              :src="provincialAddressPhotoPreview"
              ratio="1"
              fit="contain"
              class="photo-preview-image"
              @error="handleProvincialPhotoError"
            />
            <div v-else class="photo-empty-card">
              Uploaded photo could not be loaded.
            </div>
            <div class="photo-preview-meta">
              <div class="photo-preview-name ellipsis">
                {{
                  getPreviewFileName(
                    data.provincialAddressPhoto,
                    "Provincial Address Photo"
                  )
                }}
              </div>
              <div v-if="getPreviewFileSize(data.provincialAddressPhoto)">
                {{ getPreviewFileSize(data.provincialAddressPhoto) }}
              </div>
              <div class="photo-preview-actions">
                <q-btn
                  dense
                  flat
                  class="photo-action-button"
                  icon="visibility"
                  label="View"
                  :disable="provincialAddressPhotoPreviewError"
                  @click="
                    openPhotoPreview(
                      provincialAddressPhotoPreview,
                      'Provincial Address Photo'
                    )
                  "
                />
                <div
                  v-if="!isReadOnly"
                  class="photo-action-button photo-replace-control"
                >
                  <q-icon name="sync" size="15px" />
                  <span>Replace</span>
                  <q-file
                    borderless
                    class="photo-replace-input"
                    :model-value="null"
                    accept=".jpg,.jpeg,.png,image/jpg,image/jpeg,image/png"
                    :max-file-size="PHOTO_MAX_FILE_SIZE"
                    @update:model-value="setProvincialAddressPhotoPreview"
                    @rejected="notifyRejectedPhoto"
                  />
                </div>
                <q-btn
                  v-if="!isReadOnly"
                  dense
                  flat
                  class="photo-action-button"
                  icon="delete"
                  label="Remove"
                  @click="clearProvincialAddressPhoto"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!isReadOnly" align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>
    <FormDialog v-if="!isReadOnly" :dialog="dialog" />

    <q-dialog v-model="photoPreviewDialog">
      <q-card style="width: 720px; max-width: 92vw">
        <q-card-section class="row items-center q-pb-sm">
          <div class="text-subtitle2">{{ selectedPhotoPreviewLabel }}</div>
          <q-space />
          <q-btn v-close-popup flat round dense icon="close" />
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-img
            :src="selectedPhotoPreview"
            fit="contain"
            style="max-height: 72vh"
          />
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-form>
</template>

<style scoped>
.calamity-enrollment-form :deep(.q-field.q-pa-xs:not(.photo-upload-input)) {
  padding: 4px 4px 24px !important;
}

.photo-upload-card,
.photo-preview-card,
.photo-empty-card {
  box-sizing: border-box;
  min-height: 126px;
  border: 1px solid #d8dde6;
  border-radius: 8px;
  background: #f8fafc;
}

.photo-field-label {
  color: #1f2937;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  margin-bottom: 6px;
}

.photo-upload-card {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 126px;
  border-style: dashed;
  cursor: pointer;
  overflow: hidden;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.photo-empty-card {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #667085;
  font-size: 12px;
}

.photo-upload-card:hover,
.photo-upload-card:focus-within,
.photo-preview-card:hover {
  border-color: #1976d2;
  background: #f1f7ff;
  box-shadow: 0 1px 4px rgba(25, 118, 210, 0.18);
}

.photo-upload-input {
  position: absolute;
  inset: 0;
  z-index: 2;
  opacity: 0;
}

.photo-upload-input :deep(.q-field__inner),
.photo-upload-input :deep(.q-field__control),
.photo-upload-input :deep(.q-field__control-container),
.photo-upload-input :deep(.q-field__native) {
  width: 100%;
  height: 100%;
  min-height: 0;
  cursor: pointer;
}

.photo-upload-input :deep(.q-field__bottom) {
  position: absolute;
  top: calc(100% + 2px);
  left: 0;
  right: 0;
  min-height: 0;
  padding: 0;
}

.photo-upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  margin: 0 auto;
  min-height: 92px;
  line-height: 1.25;
  text-align: center;
  pointer-events: none;
}

.photo-upload-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 14px;
  border-radius: 6px;
  background: var(--q-primary);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  margin: 0 auto;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.12);
}

.photo-upload-helper {
  color: #475467;
  font-size: 12px;
  margin-top: 9px;
}

.photo-upload-hint {
  color: #667085;
  font-size: 11px;
  line-height: 1.35;
  margin-top: 5px;
}

.photo-preview-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 12px;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.photo-preview-image {
  flex: 0 0 100px;
  width: 100px;
  height: 100px;
  overflow: hidden;
  border: 1px solid #e6e9ef;
  border-radius: 6px;
  background: #eef1f5;
  cursor: default;
}

.photo-preview-meta {
  min-width: 0;
  flex: 1;
  color: #667085;
  font-size: 12px;
  line-height: 1.2;
}

.photo-preview-name {
  color: #1f2937;
  font-size: 13px;
  font-weight: 600;
}

.photo-preview-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-top: 10px;
}

.photo-action-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 30px;
  padding: 0 6px;
  border-radius: 6px;
  cursor: pointer;
  color: #475467;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  transition: background-color 0.15s ease;
}

.photo-action-button:hover {
  background: rgba(71, 84, 103, 0.08);
}

.photo-action-button :deep(.q-icon),
.photo-action-button .q-icon {
  font-size: 15px;
}

.photo-action-button :deep(.q-btn__content) {
  gap: 5px;
  min-height: 30px;
  font-size: 12px;
  line-height: 1;
}

.photo-replace-control {
  position: relative;
  width: auto;
  min-width: 0;
  color: #475467;
  overflow: hidden;
}

.photo-replace-control:hover {
  background: rgba(71, 84, 103, 0.08);
}

.photo-replace-input {
  position: absolute;
  inset: 0;
  opacity: 0;
}

.photo-replace-input :deep(.q-field__inner),
.photo-replace-input :deep(.q-field__control),
.photo-replace-input :deep(.q-field__control-container),
.photo-replace-input :deep(.q-field__native) {
  width: 100%;
  height: 100%;
  min-height: 0;
  cursor: pointer;
}

@media (max-width: 599px) {
  .photo-preview-card {
    align-items: center;
  }

  .photo-preview-image {
    flex-basis: 88px;
    width: 88px;
    height: 88px;
  }
}
</style>
