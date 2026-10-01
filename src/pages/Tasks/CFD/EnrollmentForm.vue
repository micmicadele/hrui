<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import { computed, onMounted, ref, toRefs, watch } from "vue";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import { checkTypeOf, joinArrayOfStrings } from "src/hooks/dataUtility";
import { useAddress } from "src/hooks/addressAPI";
import AddressPhotos from "./AddressPhotos.vue";
import { normalizePhotos } from "./enrollment-photos";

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

  return String(value)
    .replace(/:AM|:PM/g, "")
    .slice(0, 10);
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
    .filter((field) => normalizePhotos(field.value).length === 0)
    .map((field) => field.label);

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
  () => [
    ...addressFields.map((field) => data.value[`h${field}`]),
    ...addressFields.map((field) => data.value[`p${field}`]),
  ],
  syncAddressStrings
);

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

      <div class="address-sections">
        <section class="address-section">
          <header class="address-section-header">
            <span class="address-icon"><q-icon name="home" size="23px" /></span>
            <h2>Present Address</h2>
          </header>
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
          </div>

          <div class="address-photos-row">
            <AddressPhotos
              v-model="data.presentAddressPhoto"
              label="Present Address Photos"
              :readonly="isReadOnly"
              class="address-photos"
            />
          </div>
        </section>
        <section class="address-section">
          <header class="address-section-header">
            <span class="address-icon"
              ><q-icon name="location_on" size="23px"
            /></span>
            <h2>Provincial Address</h2>
            <q-checkbox
              size="md"
              class="same-address-toggle"
              v-model="data.is_same"
              color="primary"
              label="Same as present address"
              :disable="isReadOnly"
              @update:model-value="copyPresentAddressToProvincial"
            />
          </header>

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
          </div>

          <div class="address-photos-row">
            <AddressPhotos
              v-model="data.provincialAddressPhoto"
              label="Provincial Address Photos"
              :readonly="isReadOnly"
              class="address-photos"
            />
          </div>
        </section>
      </div>

      <div v-if="!isReadOnly" class="enrollment-actions">
        <q-btn
          unelevated
          no-caps
          class="submit-enrollment"
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>
    <FormDialog v-if="!isReadOnly" :dialog="dialog" />
  </q-form>
</template>

<style scoped>
.calamity-enrollment-form :deep(.q-field.q-pa-xs) {
  padding: 4px 4px 24px !important;
}
.address-sections {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 24px;
}
.address-section {
  min-width: 0;
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #fff;
}
.address-section-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}
.address-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 11px;
  background: #edf4fd;
  color: #346ba8;
}
.address-section-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
  color: #243b55;
}
.same-address-toggle {
  margin-left: auto;
  color: #65758a;
  font-size: 13px;
}
.address-section :deep(.q-field__control) {
  border-radius: 7px;
  background: #fff;
}
.address-section :deep(.q-field__control:before) {
  border-color: #d9e1ea;
}
.address-section :deep(.q-field__label) {
  color: #6c7e92;
}
.address-photos-row {
  border-top: 1px solid #edf1f5;
  margin-top: 4px;
  padding-top: 18px;
}
.address-photos {
  width: 100%;
}
.enrollment-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 24px;
}
.submit-enrollment {
  min-height: 44px;
  padding: 0 22px;
  border-radius: 8px;
}
@media (min-width: 1024px) and (max-width: 1500px) {
  .address-section :deep(.q-field.col-md-4) {
    width: 50%;
  }
}
@media (max-width: 1023px) {
  .address-sections {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 700px) {
  .address-section {
    padding: 16px;
  }
  .address-section-header {
    flex-wrap: wrap;
    gap: 10px;
  }
  .same-address-toggle {
    margin-left: 0;
    width: 100%;
  }
  .address-section-header h2 {
    font-size: 16px;
  }
}
</style>
